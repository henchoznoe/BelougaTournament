/**
 * File: components/admin/tournaments/tournament-actions-dropdown.tsx
 * Description: Dropdown menu with quick actions for each tournament row in the admin tournaments table.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  Archive,
  Eye,
  Globe,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  deleteTournament,
  updateTournamentStatus,
} from '@/lib/actions/tournaments'
import { ROUTES } from '@/lib/config/routes'
import type { TournamentListItem } from '@/lib/types/tournament'
import { pluralize } from '@/lib/utils/formatting'
import {
  STATUS_ACTION_LABELS,
  STATUS_TARGETS,
  statusChangeConsequences,
} from '@/lib/utils/tournament-status-copy'
import { TournamentStatus } from '@/prisma/generated/prisma/enums'

const STATUS_ICONS: Record<TournamentStatus, typeof Globe> = {
  [TournamentStatus.DRAFT]: RotateCcw,
  [TournamentStatus.PUBLISHED]: Globe,
  [TournamentStatus.ARCHIVED]: Archive,
}

interface TournamentActionsDropdownProps {
  tournament: TournamentListItem
}

export const TournamentActionsDropdown = ({
  tournament,
}: TournamentActionsDropdownProps) => {
  const [isPending, startTransition] = useTransition()
  const [target, setTarget] = useState<TournamentStatus | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const isArchived = tournament.status === TournamentStatus.ARCHIVED
  const registrations = tournament._count.registrations

  const handleStatusChange = () => {
    if (!target) return
    startTransition(async () => {
      const result = await updateTournamentStatus({
        id: tournament.id,
        status: target,
      })
      if (result.success) {
        toast.success(result.message)
        setTarget(null)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteTournament({ id: tournament.id })
      setDeleteOpen(false)
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions pour ${tournament.title}`}
            className="text-zinc-400 hover:text-zinc-200"
            onClick={e => e.stopPropagation()}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="border-white/10 bg-zinc-950"
          onClick={e => e.stopPropagation()}
        >
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_TOURNAMENT_DETAIL(tournament.slug)}>
              <Eye />
              Voir le tournoi
            </Link>
          </DropdownMenuItem>
          {!isArchived && (
            <DropdownMenuItem asChild>
              <Link href={ROUTES.ADMIN_TOURNAMENT_EDIT(tournament.slug)}>
                <Pencil />
                Modifier
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator className="bg-white/5" />
          {STATUS_TARGETS[tournament.status].map(status => {
            const Icon = STATUS_ICONS[status]
            return (
              <DropdownMenuItem key={status} onSelect={() => setTarget(status)}>
                <Icon />
                {STATUS_ACTION_LABELS[status]}
              </DropdownMenuItem>
            )
          })}
          <DropdownMenuSeparator className="bg-white/5" />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setDeleteOpen(true)}
          >
            <Trash2 />
            Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={target !== null}
        onOpenChange={open => !open && setTarget(null)}
        title={target ? `${STATUS_ACTION_LABELS[target]} ?` : ''}
        description={`« ${tournament.title} »`}
        consequences={
          target ? statusChangeConsequences(tournament, target) : []
        }
        confirmLabel={target ? STATUS_ACTION_LABELS[target] : ''}
        onConfirm={handleStatusChange}
        isPending={isPending}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        tone="danger"
        title={`Supprimer « ${tournament.title} » ?`}
        description="Le tournoi est supprimé définitivement, avec toutes ses données. Cette action est irréversible."
        consequences={[
          registrations > 0 &&
            `${registrations} inscription${pluralize(registrations)} ${registrations > 1 ? 'sont supprimées' : 'est supprimée'}.`,
          'La suppression est refusée tant que le tournoi contient des paiements encaissés.',
        ]}
        confirmLabel="Supprimer le tournoi"
        onConfirm={handleDelete}
        isPending={isPending}
      />
    </>
  )
}
