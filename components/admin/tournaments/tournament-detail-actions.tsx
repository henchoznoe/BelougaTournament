/**
 * File: components/admin/tournaments/tournament-detail-actions.tsx
 * Description: Edit and delete buttons for the admin tournament page header.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { deleteTournament } from '@/lib/actions/tournaments'
import { ROUTES } from '@/lib/config/routes'
import type { TournamentDetail } from '@/lib/types/tournament'
import { pluralize } from '@/lib/utils/formatting'
import {
  DELETE_BLOCKED_MESSAGE,
  type TournamentMoneyHolds,
} from '@/lib/utils/tournament-guards'
import { TournamentStatus } from '@/prisma/generated/prisma/enums'

interface TournamentDetailActionsProps {
  tournament: TournamentDetail
  holds: TournamentMoneyHolds
}

export const TournamentDetailActions = ({
  tournament,
  holds,
}: TournamentDetailActionsProps) => {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deleteOpen, setDeleteOpen] = useState(false)

  const isArchived = tournament.status === TournamentStatus.ARCHIVED
  const registrations = tournament._count.registrations
  const teams = tournament._count.teams

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteTournament({ id: tournament.id })
      if (result.success) {
        toast.success(result.message)
        router.push(ROUTES.ADMIN_TOURNAMENTS)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
        setDeleteOpen(false)
      }
    })
  }

  return (
    <div className="flex items-center gap-2">
      {isArchived ? (
        <Tooltip>
          <TooltipTrigger asChild>
            {/* aria-disabled keeps the button focusable so the tooltip explains why. */}
            <Button
              variant="outline"
              size="sm"
              aria-disabled="true"
              className="cursor-not-allowed opacity-50"
            >
              <Pencil />
              Modifier
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Remettez le tournoi en brouillon pour le modifier.
          </TooltipContent>
        </Tooltip>
      ) : (
        <Button variant="outline" size="sm" asChild>
          <Link href={ROUTES.ADMIN_TOURNAMENT_EDIT(tournament.slug)}>
            <Pencil />
            Modifier
          </Link>
        </Button>
      )}
      <Button
        variant="destructive"
        size="sm"
        onClick={() => setDeleteOpen(true)}
      >
        <Trash2 />
        Supprimer
      </Button>
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        tone="danger"
        title={`Supprimer « ${tournament.title} » ?`}
        description="Le tournoi est supprimé définitivement, avec toutes ses données. Cette action est irréversible."
        consequences={[
          registrations > 0 &&
            `${registrations} inscription${pluralize(registrations)} ${registrations > 1 ? 'sont supprimées' : 'est supprimée'}.`,
          teams > 0 &&
            `${teams} équipe${pluralize(teams)} ${teams > 1 ? 'sont supprimées' : 'est supprimée'}.`,
        ]}
        blockedReason={holds.heldCount > 0 ? DELETE_BLOCKED_MESSAGE : undefined}
        confirmLabel="Supprimer le tournoi"
        onConfirm={handleDelete}
        isPending={isPending}
      />
    </div>
  )
}
