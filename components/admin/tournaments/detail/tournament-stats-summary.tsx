/**
 * File: components/admin/tournaments/detail/tournament-stats-summary.tsx
 * Description: Stats summary grid (registrations, teams, entry type, format) for the tournament detail view.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  CreditCard,
  type LucideIcon,
  Swords,
  Trophy,
  Users,
} from 'lucide-react'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import {
  REGISTRATION_TYPE_LABELS,
  TOURNAMENT_FORMAT_LABELS,
} from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import type { TournamentDetail as TournamentDetailType } from '@/lib/types/tournament'
import { cn } from '@/lib/utils/cn'
import {
  calculateStripeNetAmount,
  formatCentimes,
} from '@/lib/utils/formatting'
import {
  RegistrationType,
  TournamentFormat,
} from '@/prisma/generated/prisma/enums'

interface TournamentStatsSummaryProps {
  tournament: TournamentDetailType
}

export const TournamentStatsSummary = ({
  tournament,
}: TournamentStatsSummaryProps) => {
  const isTeam = tournament.format === TournamentFormat.TEAM
  const isPaid = tournament.registrationType === RegistrationType.PAID

  const capacity = tournament.maxTeams ? ` / ${tournament.maxTeams}` : ''

  const STAT_ITEMS: {
    icon: LucideIcon
    label: string
    value: string
    subValue?: string
    href?: string
  }[] = [
    {
      icon: Users,
      label: isTeam ? 'Joueurs inscrits' : 'Joueurs inscrits (places)',
      value: isTeam
        ? `${tournament._count.registrations}`
        : `${tournament._count.registrations}${capacity}`,
      href: ROUTES.ADMIN_TOURNAMENT_TAB(tournament.slug, 'registrations'),
    },
    ...(isTeam
      ? [
          {
            icon: Swords,
            label: 'Équipes',
            value: `${tournament._count.teams}${capacity}`,
            href: ROUTES.ADMIN_TOURNAMENT_TAB(tournament.slug, 'teams'),
          },
        ]
      : []),
    {
      icon: CreditCard,
      label: "Frais d'inscription",
      value:
        isPaid && tournament.entryFeeAmount && tournament.entryFeeCurrency
          ? formatCentimes(
              tournament.entryFeeAmount,
              tournament.entryFeeCurrency,
            )
          : REGISTRATION_TYPE_LABELS[tournament.registrationType],
      subValue:
        isPaid && tournament.entryFeeAmount
          ? `${formatCentimes(calculateStripeNetAmount(tournament.entryFeeAmount), tournament.entryFeeCurrency ?? 'CHF')} après frais Stripe`
          : undefined,
    },
    {
      icon: Trophy,
      label: 'Format',
      value: isTeam
        ? `${TOURNAMENT_FORMAT_LABELS[tournament.format]} de ${tournament.teamSize}`
        : TOURNAMENT_FORMAT_LABELS[tournament.format],
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STAT_ITEMS.map(item => {
        const content = (
          <>
            <div className="rounded-lg bg-brand/10 p-2">
              <item.icon className="size-4 text-blue-400" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold tabular-nums text-white">
                {item.value}
              </p>
              {item.subValue && (
                <p className="text-xs tabular-nums text-zinc-500">
                  {item.subValue}
                </p>
              )}
              <p className="text-xs text-zinc-400">{item.label}</p>
            </div>
          </>
        )
        const className =
          'glass flex items-center gap-3 rounded-2xl p-4 transition-colors'

        return item.href ? (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              className,
              'hover:border-brand/20 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring',
            )}
            aria-label={`${item.label} : ${item.value}. Ouvrir l'onglet`}
          >
            {content}
          </Link>
        ) : (
          <div key={item.label} className={className}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
