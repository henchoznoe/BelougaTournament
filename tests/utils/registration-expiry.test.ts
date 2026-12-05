/**
 * File: tests/utils/registration-expiry.test.ts
 * Description: Unit tests for stale pending registration cleanup.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  PaymentStatus,
  RegistrationStatus,
} from '@/prisma/generated/prisma/enums'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/core/logger', () => ({ logger: { warn: vi.fn() } }))

const USER_ID = 'user-1'
const TOURNAMENT_ID = 'tournament-1'
const REGISTRATION_ID = 'registration-1'
const NOW = new Date('2026-04-23T12:00:00.000Z')
const EXPIRED_AT = new Date('2026-04-23T11:00:00.000Z')

const mockRemoveUserFromTeam = vi.fn()
vi.mock('@/lib/utils/team', () => ({
  removeUserFromTeam: (...args: unknown[]) => mockRemoveUserFromTeam(...args),
}))

const mockExpireStripeCheckout = vi.fn()
vi.mock('@/lib/utils/stripe-checkout', () => ({
  expireStripeCheckout: (...args: unknown[]) =>
    mockExpireStripeCheckout(...args),
}))

const pendingRegistration = {
  id: REGISTRATION_ID,
  userId: USER_ID,
  tournamentId: TOURNAMENT_ID,
  expiresAt: EXPIRED_AT,
  payments: [
    { id: 'local-payment', stripeCheckoutSessionId: 'cs_test_current' },
  ],
}

const mockFindMany = vi.fn()
const mockTransaction = vi.fn()
const mockTxFindUnique = vi.fn()
const mockTxRegistrationUpdate = vi.fn()
const mockTxPaymentUpdateMany = vi.fn()

vi.mock('@/lib/core/prisma', () => ({
  default: {
    tournamentRegistration: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
    },
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}))

const { cleanupExpiredPendingRegistrations } = await import(
  '@/lib/utils/registration-expiry'
)

describe('cleanupExpiredPendingRegistrations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFindMany.mockResolvedValue([pendingRegistration])
    mockTxFindUnique.mockResolvedValue(pendingRegistration)
    mockExpireStripeCheckout.mockResolvedValue(true)

    mockTransaction.mockImplementation(
      async (callback: (tx: unknown) => Promise<void>) =>
        callback({
          tournamentRegistration: {
            findUnique: mockTxFindUnique,
            update: mockTxRegistrationUpdate,
          },
          payment: {
            updateMany: mockTxPaymentUpdateMany,
          },
        }),
    )
  })

  it('returns no impacts when no stale registrations exist', async () => {
    mockFindMany.mockResolvedValue([])

    const result = await cleanupExpiredPendingRegistrations(USER_ID, NOW)

    expect(result).toEqual([])
    expect(mockTransaction).not.toHaveBeenCalled()
  })

  it('returns only committed expiration impacts without calling Next cache APIs', async () => {
    const result = await cleanupExpiredPendingRegistrations(USER_ID, NOW)

    expect(result).toEqual([{ tournamentId: TOURNAMENT_ID, userId: USER_ID }])
    expect(mockFindMany).toHaveBeenCalledWith({
      where: {
        userId: USER_ID,
        status: RegistrationStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        expiresAt: { not: null, lte: NOW },
      },
      select: expect.objectContaining({ payments: expect.any(Object) }),
    })
    expect(mockExpireStripeCheckout).toHaveBeenCalledWith('cs_test_current')
    expect(mockRemoveUserFromTeam).toHaveBeenCalledWith(
      expect.objectContaining({
        payment: expect.objectContaining({
          updateMany: mockTxPaymentUpdateMany,
        }),
      }),
      USER_ID,
      TOURNAMENT_ID,
    )
    expect(mockTxPaymentUpdateMany).toHaveBeenCalledWith({
      where: {
        registrationId: REGISTRATION_ID,
        status: { in: [PaymentStatus.PENDING, PaymentStatus.UNPAID] },
      },
      data: { status: PaymentStatus.CANCELLED },
    })
    expect(mockTxRegistrationUpdate).toHaveBeenCalledWith({
      where: { id: REGISTRATION_ID },
      data: {
        status: RegistrationStatus.EXPIRED,
        paymentStatus: PaymentStatus.CANCELLED,
        teamId: null,
        expiresAt: NOW,
      },
    })
  })

  it('keeps a reservation when Stripe Checkout has completed before the deadline cleanup', async () => {
    mockExpireStripeCheckout.mockResolvedValue(false)

    expect(await cleanupExpiredPendingRegistrations(USER_ID, NOW)).toEqual([])
    expect(mockTransaction).not.toHaveBeenCalled()
    expect(mockRemoveUserFromTeam).not.toHaveBeenCalled()
  })

  it('keeps the reservation while Stripe is unavailable', async () => {
    mockExpireStripeCheckout.mockRejectedValue(new Error('Stripe unavailable'))

    expect(await cleanupExpiredPendingRegistrations(USER_ID, NOW)).toEqual([])
    expect(mockTransaction).not.toHaveBeenCalled()
  })

  it('does not release a reservation that changed while Stripe was checked', async () => {
    mockTxFindUnique.mockResolvedValue(null)

    expect(await cleanupExpiredPendingRegistrations(USER_ID, NOW)).toEqual([])
    expect(mockTxFindUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          expiresAt: EXPIRED_AT,
          status: RegistrationStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
        }),
      }),
    )
    expect(mockRemoveUserFromTeam).not.toHaveBeenCalled()
    expect(mockTxPaymentUpdateMany).not.toHaveBeenCalled()
    expect(mockTxRegistrationUpdate).not.toHaveBeenCalled()
  })

  it('does not expire a new payment linked during cleanup', async () => {
    mockTxFindUnique.mockResolvedValue({
      ...pendingRegistration,
      payments: [
        { id: 'local-payment', stripeCheckoutSessionId: 'cs_test_new' },
      ],
    })

    expect(await cleanupExpiredPendingRegistrations(USER_ID, NOW)).toEqual([])
    expect(mockTxPaymentUpdateMany).not.toHaveBeenCalled()
    expect(mockRemoveUserFromTeam).not.toHaveBeenCalled()
  })
})
