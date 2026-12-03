/**
 * File: lib/actions/registration-cancellation.ts
 * Description: Shared helpers for resolving registration cancellations, deletions, refunds, and forfeits.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import 'server-only'
import type prisma from '@/lib/core/prisma'
import { computeRefundAmount } from '@/lib/utils/refund'
import {
  PaymentStatus,
  RegistrationStatus,
} from '@/prisma/generated/prisma/enums'

type PrismaTransaction = Parameters<
  Parameters<typeof prisma.$transaction>[0]
>[0]

/**
 * How a paid registration leaves the tournament.
 * - `refund`: the fee goes back to the player (REFUNDED).
 * - `cancel` / `forfeit`: no refund. A fee that was actually paid is kept and
 *   recorded as FORFEITED ("Non remboursé"), whoever cancelled (player, admin,
 *   kick, dissolve, ban), so kept fees are never left looking like active "PAID".
 */
type RegistrationResolution = 'cancel' | 'refund' | 'forfeit'

/** Prisma `payments` include that loads the record `cancelOrDeleteRegistration` updates. */
export const LATEST_PAYMENT_SELECT = {
  orderBy: { createdAt: 'desc' },
  take: 1,
  select: { id: true, amount: true, stripeFee: true, donationAmount: true },
} as const

interface LatestPaymentRecord {
  id: string
  amount: number
  stripeFee: number | null
  donationAmount: number | null
}

const resolveRegistrationPaymentStatus = (
  previousPaymentStatus: PaymentStatus,
  resolution: RegistrationResolution,
): PaymentStatus => {
  if (resolution === 'refund') return PaymentStatus.REFUNDED
  if (
    resolution === 'forfeit' ||
    previousPaymentStatus === PaymentStatus.PAID
  ) {
    return PaymentStatus.FORFEITED
  }
  // Unpaid, pending or failed checkouts keep their status: no money was taken.
  return previousPaymentStatus
}

/** Cancels a paid registration or deletes a free one, updating the latest payment when needed. */
export const cancelOrDeleteRegistration = async ({
  tx,
  registrationId,
  paymentRequiredSnapshot,
  previousPaymentStatus,
  latestPayment,
  resolution = 'cancel',
  clearTeamId = true,
  clearExpiresAt = false,
  refundIncludesDonation = true,
  refundAmount,
  stripeRefundId,
}: {
  tx: PrismaTransaction
  registrationId: string
  paymentRequiredSnapshot: boolean
  previousPaymentStatus: PaymentStatus
  latestPayment?: LatestPaymentRecord | null
  resolution?: RegistrationResolution
  clearTeamId?: boolean
  clearExpiresAt?: boolean
  refundIncludesDonation?: boolean
  // Stripe-first refund result, persisted as the authoritative refund record.
  refundAmount?: number
  stripeRefundId?: string
}): Promise<void> => {
  if (!paymentRequiredSnapshot) {
    await tx.tournamentRegistration.delete({ where: { id: registrationId } })
    return
  }

  const paymentStatus = resolveRegistrationPaymentStatus(
    previousPaymentStatus,
    resolution,
  )

  await tx.tournamentRegistration.update({
    where: { id: registrationId },
    data: {
      status: RegistrationStatus.CANCELLED,
      paymentStatus,
      cancelledAt: new Date(),
      ...(clearTeamId ? { teamId: null } : {}),
      ...(clearExpiresAt ? { expiresAt: null } : {}),
    },
  })

  if (!latestPayment) {
    return
  }

  if (resolution === 'refund') {
    await tx.payment.update({
      where: { id: latestPayment.id },
      data: {
        status: PaymentStatus.REFUNDED,
        // Prefer the amount actually refunded via Stripe; fall back to a local
        // computation only for legacy callers that don't pass it.
        refundAmount:
          refundAmount ??
          computeRefundAmount(
            latestPayment.amount,
            latestPayment.stripeFee,
            refundIncludesDonation ? (latestPayment.donationAmount ?? 0) : 0,
          ),
        refundedAt: new Date(),
        ...(stripeRefundId ? { stripeRefundId } : {}),
      },
    })
  }

  if (paymentStatus === PaymentStatus.FORFEITED) {
    await tx.payment.update({
      where: { id: latestPayment.id },
      data: { status: PaymentStatus.FORFEITED },
    })
  }
}
