/**
 * File: lib/utils/tournament-guards.ts
 * Description: Rules that block deleting a tournament or moving it back to draft, shared by actions and admin UI.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { PaymentStatus } from '@/prisma/generated/prisma/enums'

/** Players who paid and are still registered: the tournament must stay visible to them. */
export const ACTIVE_PAID_STATUSES = [PaymentStatus.PAID] as const

/** Money the organisation still holds (paid, or kept without refund). Deleting would erase it. */
export const HELD_PAYMENT_STATUSES = [
  PaymentStatus.PAID,
  PaymentStatus.FORFEITED,
] as const

export interface TournamentMoneyHolds {
  /** Registrations whose fee is paid and not refunded (blocks going back to draft). */
  paidCount: number
  /** Registrations whose fee is paid or kept without refund (blocks deletion). */
  heldCount: number
}

export const DRAFT_BLOCKED_MESSAGE =
  "Impossible de repasser en brouillon : des joueurs ont payé leur inscription. Remboursez-les d'abord."

export const DELETE_BLOCKED_MESSAGE =
  'Impossible de supprimer ce tournoi : il contient des paiements encaissés. Remboursez-les ou archivez le tournoi.'
