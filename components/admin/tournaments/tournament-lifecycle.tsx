/**
 * File: components/admin/tournaments/tournament-lifecycle.tsx
 * Description: Draft → Published → Archived stepper for a tournament, naming the next action and what blocks it.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { Archive, Eye, Rocket, Undo2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { Button } from '@/components/ui/button'
import { updateTournamentStatus } from '@/lib/actions/tournaments'
import { ROUTES } from '@/lib/config/routes'
import type { TournamentDetail } from '@/lib/types/tournament'
import { cn } from '@/lib/utils/cn'
import { formatDate, pluralize } from '@/lib/utils/formatting'
import {
  DRAFT_BLOCKED_MESSAGE,
  type TournamentMoneyHolds,
} from '@/lib/utils/tournament-guards'
import { TournamentStatus } from '@/prisma/generated/prisma/enums'

const STEPS = [
  {
    status: TournamentStatus.DRAFT,
    label: 'Brouillon',
    hint: 'Invisible sur le site',
  },
  {
    status: TournamentStatus.PUBLISHED,
    label: 'Publié',
    hint: 'Visible, inscriptions selon les dates',
  },
  {
    status: TournamentStatus.ARCHIVED,
    label: 'Archivé',
    hint: 'Terminé, en lecture seule',
  },
] as const

const STEP_ORDER: Record<TournamentStatus, number> = {
  [TournamentStatus.DRAFT]: 0,
  [TournamentStatus.PUBLISHED]: 1,
  [TournamentStatus.ARCHIVED]: 2,
}

interface Transition {
  target: TournamentStatus
  label: string
  icon: typeof Rocket
  primary: boolean
}

const TRANSITIONS: Record<TournamentStatus, Transition[]> = {
  [TournamentStatus.DRAFT]: [
    {
      target: TournamentStatus.PUBLISHED,
      label: 'Publier le tournoi',
      icon: Rocket,
      primary: true,
    },
  ],
  [TournamentStatus.PUBLISHED]: [
    {
      target: TournamentStatus.DRAFT,
      label: 'Remettre en brouillon',
      icon: Undo2,
      primary: false,
    },
    {
      target: TournamentStatus.ARCHIVED,
      label: 'Archiver',
      icon: Archive,
      primary: true,
    },
  ],
  [TournamentStatus.ARCHIVED]: [
    {
      target: TournamentStatus.DRAFT,
      label: 'Remettre en brouillon',
      icon: Undo2,
      primary: false,
    },
  ],
}

interface TournamentLifecycleProps {
  tournament: TournamentDetail
  holds: TournamentMoneyHolds
}

export const TournamentLifecycle = ({
  tournament,
  holds,
}: TournamentLifecycleProps) => {
  const [isPending, startTransition] = useTransition()
  const [selected, setSelected] = useState<Transition | null>(null)

  const currentIndex = STEP_ORDER[tournament.status]
  const registrations = tournament._count.registrations
  const draftBlocked = holds.paidCount > 0

  const blockedReason = (target: TournamentStatus): string | undefined =>
    target === TournamentStatus.DRAFT && draftBlocked
      ? DRAFT_BLOCKED_MESSAGE
      : undefined

  const consequences = (target: TournamentStatus): string[] => {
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

  const handleConfirm = () => {
    if (!selected) return
    startTransition(async () => {
      const result = await updateTournamentStatus({
        id: tournament.id,
        status: selected.target,
      })
      if (result.success) {
        toast.success(result.message)
        setSelected(null)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  return (
    <section
      aria-label="Cycle de vie du tournoi"
      className="glass flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <ol className="flex min-w-0 flex-1 items-start">
        {STEPS.map((step, index) => {
          const isCurrent = index === currentIndex
          const isDone = index < currentIndex

          return (
            <li
              key={step.status}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex min-w-0 flex-1 items-start"
            >
              <div className="flex min-w-0 flex-col items-start gap-1.5">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-3 shrink-0 rounded-full border-2',
                      isCurrent &&
                        'border-brand bg-brand shadow-[0_0_0_4px_oklch(0.623_0.214_259.815/0.2)]',
                      isDone && 'border-brand/60 bg-brand/40',
                      !isCurrent && !isDone && 'border-zinc-600 bg-transparent',
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      isCurrent ? 'text-white' : 'text-zinc-500',
                    )}
                  >
                    {step.label}
                  </span>
                </span>
                <span
                  className={cn(
                    'hidden pl-5 text-xs sm:block',
                    isCurrent ? 'text-zinc-400' : 'text-zinc-600',
                  )}
                >
                  {step.hint}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'mx-3 mt-1.5 h-px min-w-6 flex-1',
                    index < currentIndex ? 'bg-brand/50' : 'bg-white/10',
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>

      <div className="flex flex-col items-start gap-2 lg:items-end">
        <div className="flex flex-wrap gap-2">
          {tournament.status !== TournamentStatus.DRAFT && (
            <Button variant="ghost" size="sm" asChild>
              <a
                href={`${ROUTES.TOURNAMENTS}/${tournament.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                <Eye />
                Voir sur le site
              </a>
            </Button>
          )}
          {TRANSITIONS[tournament.status].map(transition => (
            <Button
              key={transition.target}
              size="sm"
              variant={transition.primary ? 'default' : 'outline'}
              disabled={isPending || Boolean(blockedReason(transition.target))}
              onClick={() => setSelected(transition)}
            >
              <transition.icon />
              {transition.label}
            </Button>
          ))}
        </div>
        {tournament.status !== TournamentStatus.DRAFT && draftBlocked && (
          <p className="max-w-sm text-xs text-zinc-500 lg:text-right">
            {holds.paidCount} joueur{pluralize(holds.paidCount)}{' '}
            {holds.paidCount > 1 ? 'ont' : 'a'} payé : remboursez-les pour
            repasser en brouillon.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={selected !== null}
        onOpenChange={open => !open && setSelected(null)}
        title={selected ? `${selected.label} ?` : ''}
        description={`« ${tournament.title} » passe en ${
          selected ? STEPS[STEP_ORDER[selected.target]].label.toLowerCase() : ''
        }.`}
        consequences={selected ? consequences(selected.target) : []}
        blockedReason={selected ? blockedReason(selected.target) : undefined}
        confirmLabel={selected?.label ?? ''}
        onConfirm={handleConfirm}
        isPending={isPending}
      />
    </section>
  )
}
