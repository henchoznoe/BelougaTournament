/**
 * File: lib/actions/tournament-registration-solo.ts
 * Description: Server actions for solo tournament registration:
 *   register, update field values, and cancel a pending checkout.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use server'

import { z } from 'zod'
import { authenticatedAction } from '@/lib/actions/safe-action'
import { runSerializableTransaction } from '@/lib/actions/serializable-transaction'
import {
  closePreviousRegistrationCheckout,
  fetchTournamentForRegistration,
  type RegistrationWithTournament,
  startPaidRegistrationCheckout,
  type TournamentWithFields,
  upsertRegistrationAttempt,
} from '@/lib/actions/tournament-registration-helpers'
import { getPostHogServer } from '@/lib/core/posthog'
import prisma from '@/lib/core/prisma'
import type { ActionState } from '@/lib/types/actions'
import { resolveDonationAmount } from '@/lib/utils/donation'
import {
  cleanupExpiredPendingRegistrations,
  pendingRegistrationReleaseSelect,
  releasePendingRegistration,
} from '@/lib/utils/registration-expiry'
import { validateFieldValues } from '@/lib/utils/tournament-helpers'
import {
  cancelPendingRegistrationSchema,
  registerForTournamentSchema,
  updateRegistrationFieldsSchema,
} from '@/lib/validations/tournaments'
import {
  RegistrationStatus,
  RegistrationType,
  TournamentFormat,
  TournamentStatus,
} from '@/prisma/generated/prisma/enums'

/** Updates a user's own registration field values. */
export const updateRegistrationFields = authenticatedAction({
  schema: updateRegistrationFieldsSchema,
  handler: async (data, session): Promise<ActionState> => {
    const registration = (await prisma.tournamentRegistration.findUnique({
      where: { id: data.registrationId },
      include: {
        tournament: { include: { fields: { orderBy: { order: 'asc' } } } },
      },
    })) as RegistrationWithTournament | null

    if (!registration) {
      return { success: false, message: 'Inscription introuvable.' }
    }

    if (registration.userId !== session.user.id) {
      return {
        success: false,
        message: "Vous ne pouvez pas modifier l'inscription d'un autre joueur.",
      }
    }

    if (registration.tournamentId !== data.tournamentId) {
      return { success: false, message: 'ID de tournoi invalide.' }
    }

    if (
      registration.status !== RegistrationStatus.PENDING &&
      registration.status !== RegistrationStatus.CONFIRMED
    ) {
      return {
        success: false,
        message: 'Cette inscription ne peut plus être modifiée.',
      }
    }

    if (registration.tournament.status !== TournamentStatus.PUBLISHED) {
      return {
        success: false,
        message: 'Ce tournoi est introuvable ou indisponible.',
      }
    }

    if (new Date() > registration.tournament.registrationClose) {
      return {
        success: false,
        message:
          'Les inscriptions sont fermées. Vous ne pouvez plus modifier vos informations.',
      }
    }

    const tournament: TournamentWithFields = registration.tournament
    const fieldValidation = validateFieldValues(
      tournament.fields,
      data.fieldValues,
    )
    if (!fieldValidation.valid) {
      return { success: false, message: fieldValidation.message }
    }

    await prisma.tournamentRegistration.update({
      where: { id: data.registrationId },
      data: { fieldValues: data.fieldValues },
    })

    return { success: true, message: 'Votre inscription a été mise à jour.' }
  },
})

/** Registers the current user for a tournament (solo format). */
export const registerForTournament = authenticatedAction({
  schema: registerForTournamentSchema,
  handler: async (
    data,
    session,
  ): Promise<ActionState<{ checkoutUrl: string }>> => {
    const result = await fetchTournamentForRegistration(
      session.user.id,
      data.tournamentId,
    )
    if ('error' in result)
      return result.error as ActionState<{ checkoutUrl: string }>
    const { tournament, existingRegistration } = result

    if (tournament.format === TournamentFormat.TEAM) {
      return {
        success: false,
        message:
          'Ce tournoi est en format équipe. Utilisez le formulaire équipe.',
      }
    }

    const validation = validateFieldValues(tournament.fields, data.fieldValues)
    if (!validation.valid) {
      return { success: false, message: validation.message }
    }

    if (tournament.registrationType === RegistrationType.PAID) {
      const donationResolution = resolveDonationAmount({
        tournament,
        donationAmount: data.donationAmount,
      })
      if (!donationResolution.valid) {
        return {
          success: false,
          message: donationResolution.message,
        }
      }

      if (existingRegistration) {
        const checkoutError = await closePreviousRegistrationCheckout(
          existingRegistration.id,
        )
        if (checkoutError) return checkoutError
      }
    }

    let registration: Awaited<ReturnType<typeof upsertRegistrationAttempt>>
    try {
      registration = await runSerializableTransaction(async tx => {
        if (tournament.maxTeams !== null) {
          const count = await tx.tournamentRegistration.count({
            where: {
              tournamentId: data.tournamentId,
              status: {
                in: [RegistrationStatus.PENDING, RegistrationStatus.CONFIRMED],
              },
              ...(existingRegistration
                ? { id: { not: existingRegistration.id } }
                : {}),
            },
          })
          if (count >= tournament.maxTeams) {
            throw new Error('TOURNAMENT_FULL')
          }
        }

        return upsertRegistrationAttempt({
          tx,
          existingRegistration,
          tournament,
          userId: session.user.id,
          fieldValues: data.fieldValues,
          teamId: null,
        })
      })
    } catch (error) {
      if (error instanceof Error && error.message === 'TOURNAMENT_FULL') {
        return { success: false, message: 'Le tournoi est complet.' }
      }
      throw error
    }

    if (tournament.registrationType === RegistrationType.PAID) {
      return startPaidRegistrationCheckout({
        registrationId: registration.id,
        tournament,
        userId: session.user.id,
        returnPath: data.returnPath,
        donationAmount: data.donationAmount,
      })
    }

    const ph = getPostHogServer()
    if (ph) {
      ph.capture({
        distinctId: session.user.id,
        event: 'free_registration_confirmed',
        properties: {
          tournament_id: data.tournamentId,
          format: tournament.format,
          registration_id: registration.id,
        },
      })
      await ph.flush()
    }

    return { success: true, message: 'Votre inscription a été enregistrée.' }
  },
})

/**
 * Cancels a PENDING (unpaid) registration for the current user.
 * Called on the Stripe cancel URL, which identifies the specific checkout.
 */
export const cancelMyPendingRegistrationForTournament = authenticatedAction({
  schema: cancelPendingRegistrationSchema,
  handler: async (data, session): Promise<ActionState> => {
    const userId = session.user.id

    const registration = await prisma.tournamentRegistration.findUnique({
      where: {
        tournamentId_userId: { tournamentId: data.tournamentId, userId },
      },
      select: { ...pendingRegistrationReleaseSelect, status: true },
    })

    if (!registration || registration.status !== RegistrationStatus.PENDING) {
      return { success: true, message: 'Aucune inscription en attente.' }
    }

    const [payment] = registration.payments
    if (
      registration.payments.length !== 1 ||
      payment?.id !== data.paymentId ||
      !payment.stripeCheckoutSessionId
    ) {
      return {
        success: true,
        message: 'Cette tentative de paiement n’est plus active.',
      }
    }

    const result = await releasePendingRegistration(registration)
    if (result === 'unverified') {
      return {
        success: false,
        message: 'Le paiement est en cours de vérification auprès de Stripe.',
      }
    }

    return { success: true, message: 'Inscription annulée.' }
  },
})

/** Runs profile-entry cleanup in a mutation context rather than during RSC rendering. */
export const expireMyPendingRegistrations = authenticatedAction({
  schema: z.object({}),
  // RouteFreshnessBoundary refreshes only when something actually expired.
  refreshOnSuccess: false,
  handler: async (_, session): Promise<ActionState<{ changed: boolean }>> => {
    const expired = await cleanupExpiredPendingRegistrations(session.user.id)
    return { success: true, message: '', data: { changed: expired.length > 0 } }
  },
})
