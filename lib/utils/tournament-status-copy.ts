/**
 * File: lib/utils/tournament-status-copy.ts
 * Description: Wording for tournament status changes, shared by the lifecycle bar and the list menu.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import type { TournamentListItem } from '@/lib/types/tournament'
import { formatDate, pluralize } from '@/lib/utils/formatting'
import { TournamentStatus } from '@/prisma/generated/prisma/enums'

/** Button label for each target status: the same verb appears in the dialog and the toast. */
export const STATUS_ACTION_LABELS: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]: 'Remettre en brouillon',
  [TournamentStatus.PUBLISHED]: 'Publier le tournoi',
  [TournamentStatus.ARCHIVED]: 'Archiver',
}

/** Status changes allowed from each status. */
export const STATUS_TARGETS: Record<TournamentStatus, TournamentStatus[]> = {
  [TournamentStatus.DRAFT]: [TournamentStatus.PUBLISHED],
  [TournamentStatus.PUBLISHED]: [
    TournamentStatus.DRAFT,
    TournamentStatus.ARCHIVED,
  ],
  [TournamentStatus.ARCHIVED]: [TournamentStatus.DRAFT],
}

/** What happens when the tournament moves to `target`, one sentence per effect. */
export const statusChangeConsequences = (
  tournament: Pick<
    TournamentListItem,
    'registrationOpen' | 'registrationClose' | '_count'
  >,
  target: TournamentStatus,
): string[] => {
  const registrations = tournament._count.registrations
  switch (target) {
    case TournamentStatus.PUBLISHED:
      return [
        'Le tournoi devient visible sur le site public.',
        `Les inscriptions ouvrent le ${formatDate(tournament.registrationOpen)} et ferment le ${formatDate(tournament.registrationClose)}.`,
      ]
    case TournamentStatus.ARCHIVED:
      return [
        'Le tournoi passe dans les archives du site.',
        'Les inscriptions sont fermées et le tournoi ne peut plus être modifié.',
      ]
    default:
      return [
        'Le tournoi disparaît du site public.',
        ...(registrations > 0
          ? [
              `Ses ${registrations} inscrit${pluralize(registrations)} ne le voient plus, mais leurs inscriptions sont conservées.`,
            ]
          : []),
      ]
  }
}
