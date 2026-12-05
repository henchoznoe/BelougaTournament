/**
 * File: lib/utils/registration-expiry.ts
 * Description: Server-only helpers that clean up expired pending registrations.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import 'server-only'
import { runSerializableTransaction } from '@/lib/actions/serializable-transaction'
import { logger } from '@/lib/core/logger'
import prisma from '@/lib/core/prisma'
import { expireStripeCheckout } from '@/lib/utils/stripe-checkout'
import { removeUserFromTeam } from '@/lib/utils/team'
import type { Prisma } from '@/prisma/generated/prisma/client'
import {
  PaymentStatus,
  RegistrationStatus,
} from '@/prisma/generated/prisma/enums'

export const pendingRegistrationReleaseSelect = {
  id: true,
  userId: true,
  tournamentId: true,
  expiresAt: true,
  payments: {
    where: { status: { in: [PaymentStatus.PENDING, PaymentStatus.UNPAID] } },
    select: { id: true, stripeCheckoutSessionId: true },
  },
} satisfies Prisma.TournamentRegistrationSelect

type PendingRegistration = Prisma.TournamentRegistrationGetPayload<{
  select: typeof pendingRegistrationReleaseSelect
}>

/** Releases a reservation only when Stripe has closed its checkout and it is still current. */
export const releasePendingRegistration = async (
  registration: PendingRegistration,
  now = new Date(),
): Promise<'released' | 'changed' | 'unverified'> => {
  try {
    for (const payment of registration.payments) {
      if (
        !payment.stripeCheckoutSessionId &&
        (!registration.expiresAt || registration.expiresAt > now)
      ) {
        return 'unverified'
      }
      if (
        payment.stripeCheckoutSessionId &&
        !(await expireStripeCheckout(payment.stripeCheckoutSessionId))
      ) {
        return 'unverified'
      }
    }
  } catch (error) {
    logger.warn(
      { error, registrationId: registration.id },
      'Could not verify Stripe Checkout before releasing a reservation',
    )
    return 'unverified'
  }

  return runSerializableTransaction(async tx => {
    const current = await tx.tournamentRegistration.findUnique({
      where: {
        id: registration.id,
        status: RegistrationStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        expiresAt: registration.expiresAt,
      },
      select: pendingRegistrationReleaseSelect,
    })

    if (
      !current ||
      current.payments.length !== registration.payments.length ||
      current.payments.some(
        payment =>
          !registration.payments.some(
            previous =>
              previous.id === payment.id &&
              previous.stripeCheckoutSessionId ===
                payment.stripeCheckoutSessionId,
          ),
      )
    ) {
      return 'changed'
    }

    await tx.payment.updateMany({
      where: {
        registrationId: registration.id,
        status: { in: [PaymentStatus.PENDING, PaymentStatus.UNPAID] },
      },
      data: { status: PaymentStatus.CANCELLED },
    })

    await tx.tournamentRegistration.update({
      where: { id: registration.id },
      data: {
        status: RegistrationStatus.EXPIRED,
        paymentStatus: PaymentStatus.CANCELLED,
        teamId: null,
        expiresAt: now,
      },
    })
    await removeUserFromTeam(tx, registration.userId, registration.tournamentId)
    return 'released'
  })
}

/**
 * Expires any stale PENDING registrations for a user.
 *
 * This is the server-side safety net when the browser never returns from Stripe
 * or a webhook delivery is delayed/missed. Team memberships are cleaned up so a
 * stale pending captain does not keep blocking a team slot.
 */
export const cleanupExpiredPendingRegistrations = async (
  userId: string,
  now = new Date(),
): Promise<{ tournamentId: string; userId: string }[]> => {
  const staleRegistrations = await prisma.tournamentRegistration.findMany({
    where: {
      userId,
      status: RegistrationStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      expiresAt: { not: null, lte: now },
    },
    select: pendingRegistrationReleaseSelect,
  })

  const expired: { tournamentId: string; userId: string }[] = []
  for (const registration of staleRegistrations) {
    if ((await releasePendingRegistration(registration, now)) === 'released') {
      expired.push({ tournamentId: registration.tournamentId, userId })
    }
  }
  return expired
}
