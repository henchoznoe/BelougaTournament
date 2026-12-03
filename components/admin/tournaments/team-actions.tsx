/**
 * File: components/admin/tournaments/team-actions.tsx
 * Description: Admin team actions shared by the teams tab and the team page (members, rename, logo, dissolve).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  Crown,
  ImageOff,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserMinus,
  UserRound,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  adminDeleteTeamLogo,
  adminPromoteCaptain,
  adminUpdateTeamName,
} from '@/lib/actions/registrations-team'
import { dissolveTeam, kickPlayer } from '@/lib/actions/tournament-team'
import { VALIDATION_LIMITS } from '@/lib/config/constants'
import { ROUTES } from '@/lib/config/routes'
import type {
  TeamItem,
  TeamMemberItem,
  TournamentDetail,
} from '@/lib/types/tournament'
import { pluralize } from '@/lib/utils/formatting'
import { RegistrationType } from '@/prisma/generated/prisma/enums'

// ─── Member Actions ──────────────────────────────────────────────────────────

interface MemberActionsProps {
  tournament: TournamentDetail
  team: TeamItem
  member: TeamMemberItem
}

export const MemberActions = ({
  tournament,
  team,
  member,
}: MemberActionsProps) => {
  const [isPending, startTransition] = useTransition()
  const [promoteOpen, setPromoteOpen] = useState(false)
  const [kickOpen, setKickOpen] = useState(false)

  const isCaptain = team.captain.id === member.user.id
  const displayName = member.user.displayName || member.user.name
  const isPaidTournament = tournament.registrationType === RegistrationType.PAID

  const handlePromote = () => {
    startTransition(async () => {
      const result = await adminPromoteCaptain({
        teamId: team.id,
        userId: member.user.id,
      })
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
      setPromoteOpen(false)
    })
  }

  const handleKick = () => {
    startTransition(async () => {
      const result = await kickPlayer({
        tournamentId: tournament.id,
        teamId: team.id,
        userId: member.user.id,
      })
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
      setKickOpen(false)
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="size-7 p-0"
            aria-label="Actions du membre"
          >
            <MoreHorizontal className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_USER_DETAIL(member.user.id)}>
              <UserRound className="size-4" />
              Voir l'utilisateur
            </Link>
          </DropdownMenuItem>
          {!isCaptain && (
            <DropdownMenuItem onSelect={() => setPromoteOpen(true)}>
              <Crown className="size-4" />
              Promouvoir capitaine
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setKickOpen(true)}
          >
            <UserMinus />
            Exclure de l'équipe
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={promoteOpen}
        onOpenChange={setPromoteOpen}
        title={`Promouvoir ${displayName} capitaine ?`}
        description={`${displayName} deviendra le capitaine de l'équipe ${team.name}. L'ancien capitaine restera membre.`}
        confirmLabel="Promouvoir capitaine"
        onConfirm={handlePromote}
        isPending={isPending}
      />

      <ConfirmDialog
        open={kickOpen}
        onOpenChange={setKickOpen}
        tone="danger"
        title={`Exclure ${displayName} de l'équipe ?`}
        description="Le joueur quitte l'équipe et son inscription au tournoi est annulée."
        consequences={[
          isCaptain &&
            team.members.length > 1 &&
            'Le membre le plus ancien devient capitaine.',
          isCaptain &&
            team.members.length === 1 &&
            "L'équipe est dissoute, car c'est son dernier membre.",
          isPaidTournament &&
            "S'il a payé ses frais d'inscription, ils ne sont pas remboursés : l'inscription passe en « Non remboursé ».",
        ]}
        confirmLabel="Exclure de l'équipe"
        onConfirm={handleKick}
        isPending={isPending}
      />
    </>
  )
}

// ─── Dissolve Team Button ────────────────────────────────────────────────────

interface DissolveTeamButtonProps {
  tournament: TournamentDetail
  team: TeamItem
  /** Where to go once the team no longer exists (used on the team page). */
  redirectTo?: string
  /** Show the label on every screen size (header buttons). */
  showLabel?: boolean
}

export const DissolveTeamButton = ({
  tournament,
  team,
  redirectTo,
  showLabel = false,
}: DissolveTeamButtonProps) => {
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleDissolve = () => {
    startTransition(async () => {
      const result = await dissolveTeam({
        tournamentId: tournament.id,
        teamId: team.id,
      })
      setOpen(false)
      if (result.success) {
        toast.success(result.message)
        if (redirectTo) router.push(redirectTo)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
        aria-label={`Dissoudre l'équipe ${team.name}`}
      >
        <Trash2 className="size-3.5" />
        <span className={showLabel ? undefined : 'hidden sm:inline'}>
          {showLabel ? "Dissoudre l'équipe" : 'Dissoudre'}
        </span>
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        tone="danger"
        title={`Dissoudre l'équipe ${team.name} ?`}
        description={`L'équipe est supprimée et l'inscription de ses ${team.members.length} membre${pluralize(team.members.length)} est annulée. Cette action est irréversible.`}
        consequences={[
          tournament.registrationType === RegistrationType.PAID &&
            "Les frais d'inscription payés ne sont pas remboursés : ces inscriptions passent en « Non remboursé ».",
        ]}
        confirmLabel="Dissoudre l'équipe"
        onConfirm={handleDissolve}
        isPending={isPending}
      />
    </>
  )
}

// ─── Rename Team ─────────────────────────────────────────────────────────────

interface TeamRef {
  id: string
  name: string
}

export const RenameTeamButton = ({ team }: { team: TeamRef }) => {
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(team.name)
  const trimmed = name.trim()

  const handleRename = () => {
    startTransition(async () => {
      const result = await adminUpdateTeamName({
        teamId: team.id,
        name: trimmed,
      })
      if (result.success) {
        toast.success(result.message)
        setOpen(false)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setName(team.name)
          setOpen(true)
        }}
      >
        <Pencil />
        Renommer
      </Button>
      <Dialog open={open} onOpenChange={next => !isPending && setOpen(next)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renommer l'équipe</DialogTitle>
            <DialogDescription>
              Le nouveau nom est visible tout de suite sur le site public.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="admin-rename-team">Nom de l'équipe</Label>
            <Input
              id="admin-rename-team"
              value={name}
              onChange={event => setName(event.target.value)}
              maxLength={VALIDATION_LIMITS.TEAM_NAME_MAX}
              disabled={isPending}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Fermer
            </Button>
            <Button
              onClick={handleRename}
              disabled={
                isPending ||
                trimmed.length < VALIDATION_LIMITS.TEAM_NAME_MIN ||
                trimmed === team.name
              }
            >
              Renommer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

// ─── Remove Team Logo ────────────────────────────────────────────────────────

export const RemoveTeamLogoButton = ({ team }: { team: TeamRef }) => {
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  const handleRemove = () => {
    startTransition(async () => {
      const result = await adminDeleteTeamLogo({ teamId: team.id })
      setOpen(false)
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <ImageOff />
        Retirer le logo
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        tone="danger"
        title={`Retirer le logo de ${team.name} ?`}
        description="Le logo est supprimé définitivement. Le capitaine pourra en importer un nouveau."
        confirmLabel="Retirer le logo"
        onConfirm={handleRemove}
        isPending={isPending}
      />
    </>
  )
}
