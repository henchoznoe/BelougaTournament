/**
 * File: tests/services/dashboard.test.ts
 * Description: Unit tests for admin dashboard statistics services.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_CURRENCY } from '@/lib/config/constants'
import { Role } from '@/prisma/generated/prisma/enums'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('server-only', () => ({}))
vi.mock('next/server', () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}))
vi.mock('@/lib/core/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}))

const mockTournamentCount = vi.fn()
const mockUserCount = vi.fn()
const mockSponsorCount = vi.fn()
const mockRegistrationFindMany = vi.fn()
const mockUserFindMany = vi.fn()
const mockPaymentFindMany = vi.fn()

vi.mock('@/lib/core/prisma', () => ({
  default: {
    tournament: {
      count: (...args: unknown[]) => mockTournamentCount(...args),
    },
    user: {
      count: (...args: unknown[]) => mockUserCount(...args),
      findMany: (...args: unknown[]) => mockUserFindMany(...args),
    },
    sponsor: {
      count: (...args: unknown[]) => mockSponsorCount(...args),
    },
    tournamentRegistration: {
      findMany: (...args: unknown[]) => mockRegistrationFindMany(...args),
    },
    payment: {
      findMany: (...args: unknown[]) => mockPaymentFindMany(...args),
    },
  },
}))

// ---------------------------------------------------------------------------
// Module under test
// ---------------------------------------------------------------------------

const {
  getDashboardStats,
  getRecentVisits,
  getRecentRegistrations,
  getDashboardPaymentStats,
} = await import('@/lib/services/dashboard')

// ---------------------------------------------------------------------------
// getDashboardStats
// ---------------------------------------------------------------------------

describe('getDashboardStats', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns aggregated stats from the database', async () => {
    mockTournamentCount
      .mockResolvedValueOnce(10) // total
      .mockResolvedValueOnce(4) // DRAFT
      .mockResolvedValueOnce(5) // PUBLISHED
      .mockResolvedValueOnce(1) // ARCHIVED
    mockUserCount
      .mockResolvedValueOnce(50) // total users
      .mockResolvedValueOnce(42) // players (role USER)
      .mockResolvedValueOnce(3) // admins
      .mockResolvedValueOnce(2) // super admins
      .mockResolvedValueOnce(2) // banned
    mockSponsorCount
      .mockResolvedValueOnce(6) // total sponsors
      .mockResolvedValueOnce(4) // enabled sponsors

    const result = await getDashboardStats()

    expect(result).toEqual({
      tournaments: {
        total: 10,
        byStatus: { DRAFT: 4, PUBLISHED: 5, ARCHIVED: 1 },
      },
      users: {
        total: 50,
        players: 42,
        admins: 3,
        superAdmins: 2,
        banned: 2,
      },
      sponsors: {
        total: 6,
        enabled: 4,
        disabled: 2,
      },
    })
  })

  it('counts only active bans (permanent or not yet expired)', async () => {
    mockTournamentCount.mockResolvedValue(0)
    mockUserCount.mockResolvedValue(0)
    mockSponsorCount.mockResolvedValue(0)

    await getDashboardStats()

    expect(mockUserCount).toHaveBeenNthCalledWith(5, {
      where: {
        bannedAt: { not: null },
        OR: [{ bannedUntil: null }, { bannedUntil: { gt: expect.any(Date) } }],
      },
    })
  })

  it('propagates database errors instead of caching zero statistics', async () => {
    mockTournamentCount.mockRejectedValue(new Error('DB error'))

    await expect(getDashboardStats()).rejects.toThrow()
  })
})

// ---------------------------------------------------------------------------
// getRecentVisits
// ---------------------------------------------------------------------------

describe('getRecentVisits', () => {
  beforeEach(() => vi.clearAllMocks())

  const MOCK_VISITS = [
    {
      id: 'user-1',
      name: 'PlayerOne',
      displayName: 'Player One',
      image: null,
      role: Role.USER,
      lastSeenAt: new Date('2026-04-15T10:00:00Z'),
    },
    {
      id: 'user-2',
      name: 'AdminUser',
      displayName: 'Admin User',
      image: 'https://cdn.discordapp.com/avatars/456/def.png',
      role: Role.ADMIN,
      lastSeenAt: new Date('2026-04-14T08:00:00Z'),
    },
  ]

  it('returns recent visits ordered by lastSeenAt desc', async () => {
    mockUserFindMany.mockResolvedValue(MOCK_VISITS)

    const result = await getRecentVisits()

    expect(result).toEqual(MOCK_VISITS)
    expect(mockUserFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { lastSeenAt: { not: null } },
        orderBy: { lastSeenAt: 'desc' },
      }),
    )
  })

  it('respects the limit parameter', async () => {
    mockUserFindMany.mockResolvedValue([])

    await getRecentVisits(3)

    expect(mockUserFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 3 }),
    )
  })

  it('propagates database errors instead of caching an empty result', async () => {
    mockUserFindMany.mockRejectedValue(new Error('DB error'))

    await expect(getRecentVisits()).rejects.toThrow()
  })
})

// ---------------------------------------------------------------------------
// getRecentRegistrations
// ---------------------------------------------------------------------------

describe('getRecentRegistrations', () => {
  beforeEach(() => vi.clearAllMocks())

  const MOCK_REGISTRATIONS = [
    {
      id: 'reg-1',
      createdAt: new Date('2026-03-01'),
      user: { name: 'PlayerOne', image: null },
      tournament: {
        id: 'tourn-1',
        title: 'Tournoi Alpha',
        slug: 'tournoi-alpha',
      },
      team: { name: 'Team Alpha' },
    },
  ]

  it('returns recent registrations', async () => {
    mockRegistrationFindMany.mockResolvedValue(MOCK_REGISTRATIONS)

    const result = await getRecentRegistrations()

    expect(result).toEqual(MOCK_REGISTRATIONS)
    expect(mockRegistrationFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: 'desc' } }),
    )
  })

  it('respects the limit parameter', async () => {
    mockRegistrationFindMany.mockResolvedValue([])

    await getRecentRegistrations(3)

    expect(mockRegistrationFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 3 }),
    )
  })

  it('propagates database errors instead of caching an empty result', async () => {
    mockRegistrationFindMany.mockRejectedValue(new Error('DB error'))

    await expect(getRecentRegistrations()).rejects.toThrow()
  })
})

// ---------------------------------------------------------------------------
// getDashboardPaymentStats
// ---------------------------------------------------------------------------

describe('getDashboardPaymentStats', () => {
  beforeEach(() => vi.clearAllMocks())

  const EMPTY_STATS = {
    totalRevenue: 0,
    totalRefunded: 0,
    totalStripeFees: 0,
    netRevenue: 0,
    transactionCount: 0,
    refundCount: 0,
    forfeitedCount: 0,
    totalForfeited: 0,
    totalDonations: 0,
    donationCount: 0,
    currency: 'CHF',
    byTournament: [],
  }

  it('returns empty stats when no payments exist', async () => {
    mockPaymentFindMany.mockResolvedValue([])

    expect(await getDashboardPaymentStats()).toEqual(EMPTY_STATS)
  })

  it('aggregates PAID payments correctly', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 1000,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
      {
        amount: 2000,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalRevenue).toBe(3000)
    expect(result.totalRefunded).toBe(0)
    expect(result.netRevenue).toBe(3000)
    expect(result.transactionCount).toBe(2)
    expect(result.refundCount).toBe(0)
    expect(result.currency).toBe('CHF')
    expect(result.byTournament).toHaveLength(1)
    expect(result.byTournament[0].revenue).toBe(3000)
    expect(result.byTournament[0].paidCount).toBe(2)
  })

  it('handles REFUNDED payments (counts original amount as revenue + refund)', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 1500,
        currency: 'CHF',
        status: 'REFUNDED',
        refundAmount: 1500,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalRevenue).toBe(1500)
    expect(result.totalRefunded).toBe(1500)
    expect(result.netRevenue).toBe(0)
    expect(result.transactionCount).toBe(1)
    expect(result.refundCount).toBe(1)
  })

  it('uses payment.amount as fallback when refundAmount is null', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 2000,
        currency: 'CHF',
        status: 'REFUNDED',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalRefunded).toBe(2000)
    expect(result.netRevenue).toBe(0)
  })

  it('falls back to the default currency when the first payment currency is empty', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 1000,
        currency: '',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.currency).toBe(DEFAULT_CURRENCY)
  })

  it('groups payments by tournament and sorts by revenue descending', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 500,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Small', slug: 'small' },
        },
      },
      {
        amount: 3000,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't2', title: 'Big', slug: 'big' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.byTournament).toHaveLength(2)
    expect(result.byTournament[0].id).toBe('t2')
    expect(result.byTournament[0].revenue).toBe(3000)
    expect(result.byTournament[1].id).toBe('t1')
    expect(result.byTournament[1].revenue).toBe(500)
  })

  it('mixes PAID and REFUNDED across tournaments', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 1000,
        currency: 'EUR',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'A', slug: 'a' },
        },
      },
      {
        amount: 1000,
        currency: 'EUR',
        status: 'REFUNDED',
        refundAmount: 800,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'A', slug: 'a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalRevenue).toBe(2000)
    expect(result.totalRefunded).toBe(800)
    expect(result.netRevenue).toBe(1200)
    expect(result.transactionCount).toBe(2)
    expect(result.refundCount).toBe(1)
    expect(result.currency).toBe('EUR')
    expect(result.byTournament[0].revenue).toBe(2000)
    expect(result.byTournament[0].refunded).toBe(800)
    expect(result.byTournament[0].paidCount).toBe(2)
    expect(result.byTournament[0].refundedCount).toBe(1)
  })

  it('aggregates donation amounts across PAID payments', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 1500,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: 500,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
      {
        amount: 1200,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: 200,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
      {
        amount: 1000,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalDonations).toBe(700)
    expect(result.donationCount).toBe(2)
    expect(result.byTournament[0].donations).toBe(700)
    expect(result.byTournament[0].donationCount).toBe(2)
  })

  it('tracks forfeited entry fees separately from voluntary donations', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        // Player forfeited with no optional donation: full entryFee (1000) is a forfeit
        amount: 1000,
        currency: 'CHF',
        status: 'FORFEITED',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
      {
        // Player forfeited with an optional 200 donation on top of an 800 entry fee
        // → 800 forfeited entry fee + 200 voluntary donation
        amount: 1000,
        currency: 'CHF',
        status: 'FORFEITED',
        refundAmount: null,
        stripeFee: null,
        donationAmount: 200,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    // Forfeited entry fees: 1000 + 800 = 1800
    expect(result.totalForfeited).toBe(1800)
    expect(result.forfeitedCount).toBe(2)
    // Only the voluntary donation portion (200) counts as a donation
    expect(result.totalDonations).toBe(200)
    expect(result.donationCount).toBe(1)
    expect(result.byTournament[0].forfeited).toBe(1800)
    expect(result.byTournament[0].donations).toBe(200)
    expect(result.byTournament[0].donationCount).toBe(1)
  })

  it('counts only the donation portion when a forfeited payment was entirely a donation', async () => {
    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 500,
        currency: 'CHF',
        status: 'FORFEITED',
        refundAmount: null,
        stripeFee: null,
        donationAmount: 500,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalForfeited).toBe(0)
    expect(result.totalDonations).toBe(500)
    expect(result.donationCount).toBe(1)
    expect(result.byTournament[0].forfeited).toBe(0)
    expect(result.byTournament[0].donations).toBe(500)
  })

  it('skips payment aggregation safely when a grouped tournament entry is unexpectedly missing', async () => {
    const originalGet = Map.prototype.get
    const mapGetSpy = vi
      .spyOn(Map.prototype, 'get')
      .mockImplementation(function (this: Map<string, unknown>, key: string) {
        if (key === 't1') {
          return undefined
        }

        return Reflect.apply(originalGet, this, [key]) as unknown
      })

    mockPaymentFindMany.mockResolvedValue([
      {
        amount: 1000,
        currency: 'CHF',
        status: 'PAID',
        refundAmount: null,
        stripeFee: null,
        donationAmount: null,
        registration: {
          tournament: { id: 't1', title: 'Tournoi A', slug: 'tournoi-a' },
        },
      },
    ])

    const result = await getDashboardPaymentStats()

    expect(result.totalRevenue).toBe(0)
    expect(result.transactionCount).toBe(0)
    expect(result.byTournament).toEqual([
      expect.objectContaining({ id: 't1', revenue: 0 }),
    ])

    mapGetSpy.mockRestore()
  })

  it('propagates database errors instead of caching fallback data', async () => {
    mockPaymentFindMany.mockRejectedValue(new Error('DB error'))

    await expect(getDashboardPaymentStats()).rejects.toThrow()
  })
})
