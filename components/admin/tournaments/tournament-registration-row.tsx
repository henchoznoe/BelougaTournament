/**
 * File: components/admin/tournaments/tournament-registration-row.tsx
 * Description: Registration table row with expandable fields and row action dropdown.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  HandHeart,
  ImageOff,
  Loader2,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
  Type,
  UserRound,
} from 'lucide-react'
import Image from 'next/image'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
  ChangeTeamDialog,
  DeleteRegistrationDialog,
  EditFieldsDialog,
  RefundRegistrationDialog,
  RenameTeamDialog,
} from '@/components/admin/tournaments/tournament-registration-dialogs'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PendingLink as Link } from '@/components/ui/pending-link'
import { TableCell, TableRow } from '@/components/ui/table'
import { adminDeleteTeamLogo } from '@/lib/actions/registrations-team'
import {
  PAYMENT_STATUS_META,
  REGISTRATION_STATUS_META,
} from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import type {
  TeamItem,
  TournamentDetail,
  TournamentFieldItem,
  TournamentRegistrationItem,
} from '@/lib/types/tournament'
import { formatCentimes, formatDate } from '@/lib/utils/formatting'
import { parseFieldValues } from '@/lib/utils/tournament-helpers'
import {
  PaymentStatus,
  TournamentFormat,
} from '@/prisma/generated/prisma/enums'

// ─── Registration Row Actions ────────────────────────────────────────────────

interface RowActionsProps {
  registration: TournamentRegistrationItem
  tournament: TournamentDetail
  teams: TeamItem[]
  fields: TournamentFieldItem[]
}

const RowActions = ({
  registration,
  tournament,
  teams,
  fields,
}: RowActionsProps) => {
  const [isPending, startTransition] = useTransition()
  const [editFieldsOpen, setEditFieldsOpen] = useState(false)
  const [changeTeamOpen, setChangeTeamOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [refundOpen, setRefundOpen] = useState(false)
  const [renameTeamOpen, setRenameTeamOpen] = useState(false)

  const isTeam = tournament.format === TournamentFormat.TEAM
  const canRefund = registration.paymentStatus === PaymentStatus.PAID

  const handleDeleteLogo = () => {
    const teamId = registration.team?.id
    if (!teamId) return
    startTransition(async () => {
      const result = await adminDeleteTeamLogo({ teamId })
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
            size="sm"
            className="size-8 p-0"
            aria-label="Actions"
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_USER_DETAIL(registration.user.id)}>
              <UserRound className="size-4" />
              Voir l'utilisateur
            </Link>
          </DropdownMenuItem>
          {fields.length > 0 && (
            <DropdownMenuItem onSelect={() => setEditFieldsOpen(true)}>
              <Pencil className="size-4" />
              Modifier les champs
            </DropdownMenuItem>
          )}
          {isTeam && (
            <DropdownMenuItem onSelect={() => setChangeTeamOpen(true)}>
              <ArrowRightLeft className="size-4" />
              Changer d'équipe
            </DropdownMenuItem>
          )}
          {isTeam && registration.team && (
            <DropdownMenuItem onSelect={() => setRenameTeamOpen(true)}>
              <Type className="size-4" />
              Renommer l'équipe
            </DropdownMenuItem>
          )}
          {isTeam && registration.team?.logoUrl && (
            <DropdownMenuItem
              onSelect={handleDeleteLogo}
              className="text-amber-400 focus:text-amber-300"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ImageOff className="size-4" />
              )}
              Retirer le logo
            </DropdownMenuItem>
          )}
          {canRefund && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setRefundOpen(true)}>
                <RefreshCw />
                Rembourser
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setDeleteOpen(true)}
          >
            <Trash2 />
            Annuler l'inscription
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditFieldsDialog
        open={editFieldsOpen}
        onOpenChange={setEditFieldsOpen}
        registration={registration}
        fields={fields}
      />
      {isTeam && (
        <ChangeTeamDialog
          open={changeTeamOpen}
          onOpenChange={setChangeTeamOpen}
          registration={registration}
          teams={teams}
        />
      )}
      <DeleteRegistrationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        registration={registration}
      />
      <RefundRegistrationDialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        registration={registration}
      />
      {isTeam && registration.team && (
        <RenameTeamDialog
          open={renameTeamOpen}
          onOpenChange={setRenameTeamOpen}
          registration={registration}
        />
      )}
    </>
  )
}

// ─── Registration Row ────────────────────────────────────────────────────────

interface RegistrationRowProps {
  registration: TournamentRegistrationItem
  tournament: TournamentDetail
  teams: TeamItem[]
  fields: TournamentFieldItem[]
  isTeam: boolean
  isPaid: boolean
  isExpanded: boolean
  hasFieldValues: boolean
  onToggleExpand: () => void
}

export const RegistrationRow = ({
  registration,
  tournament,
  teams,
  fields,
  isTeam,
  isPaid,
  isExpanded,
  hasFieldValues,
  onToggleExpand,
}: RegistrationRowProps) => {
  const displayName = registration.user.displayName || registration.user.name
  const fieldValues = parseFieldValues(registration.fieldValues)

  return (
    <>
      <TableRow className="border-white/5">
        <TableCell className="w-8">
          {hasFieldValues && (
            <button
              type="button"
              onClick={onToggleExpand}
              className="rounded p-1 text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-300"
              aria-label={
                isExpanded ? 'Masquer les détails' : 'Afficher les détails'
              }
            >
              {isExpanded ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          )}
        </TableCell>
        <TableCell>
          <Link
            href={ROUTES.ADMIN_USER_DETAIL(registration.user.id)}
            className="flex items-center gap-2 transition-colors hover:text-blue-400"
          >
            {registration.user.image ? (
              <Image
                src={registration.user.image}
                alt={displayName}
                width={24}
                height={24}
                className="rounded-full"
              />
            ) : (
              <div className="flex size-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-zinc-400">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="font-medium text-zinc-200">{displayName}</span>
          </Link>
        </TableCell>
        {isTeam && (
          <TableCell className="hidden md:table-cell">
            {registration.team ? (
              <div className="flex items-center gap-1.5">
                {registration.team.logoUrl && (
                  <div className="relative size-5 shrink-0 overflow-hidden rounded">
                    <Image
                      src={registration.team.logoUrl}
                      alt={`Logo ${registration.team.name}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <span className="text-sm text-zinc-300">
                  {registration.team.name}
                </span>
                {registration.team.captainId === registration.user.id && (
                  <StatusBadge meta={{ label: 'Capitaine', tone: 'brand' }} />
                )}
              </div>
            ) : (
              <span className="text-sm text-zinc-600">—</span>
            )}
          </TableCell>
        )}
        <TableCell>
          <StatusBadge meta={REGISTRATION_STATUS_META[registration.status]} />
        </TableCell>
        {isPaid && (
          <TableCell className="hidden sm:table-cell">
            <div className="flex flex-col gap-1">
              <StatusBadge
                meta={PAYMENT_STATUS_META[registration.paymentStatus]}
              />
              {registration.donationAmountSnapshot != null &&
                registration.donationAmountSnapshot > 0 && (
                  <StatusBadge
                    meta={{
                      label: `Don ${formatCentimes(registration.donationAmountSnapshot)}`,
                      tone: 'donation',
                    }}
                    icon={<HandHeart aria-hidden="true" />}
                  />
                )}
            </div>
          </TableCell>
        )}
        <TableCell className="hidden text-sm text-zinc-400 lg:table-cell">
          {formatDate(registration.createdAt)}
        </TableCell>
        <TableCell className="w-10">
          <RowActions
            registration={registration}
            tournament={tournament}
            teams={teams}
            fields={fields}
          />
        </TableCell>
      </TableRow>

      {/* Expandable field values row */}
      {isExpanded && hasFieldValues && (
        <TableRow className="border-white/5 bg-white/2">
          <TableCell colSpan={isTeam && isPaid ? 7 : isTeam || isPaid ? 6 : 5}>
            <div className="grid gap-2 px-2 py-1 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map(field => (
                <div
                  key={field.id}
                  className="flex items-baseline gap-2 text-sm"
                >
                  <span className="text-zinc-500">{field.label} :</span>
                  <span className="font-medium text-zinc-200">
                    {fieldValues[field.label] !== undefined &&
                    fieldValues[field.label] !== ''
                      ? String(fieldValues[field.label])
                      : '—'}
                  </span>
                </div>
              ))}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
