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
  MoreHorizontal,
  Pencil,
  ReceiptText,
  RefreshCw,
  Shield,
  Trash2,
  UserRound,
} from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import {
  ChangeTeamDialog,
  DeleteRegistrationDialog,
  EditFieldsDialog,
  RefundRegistrationDialog,
} from '@/components/admin/tournaments/tournament-registration-dialogs'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { RegistrationDetailSheet } from '@/components/admin/ui/registration-detail-sheet'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TableCell, TableRow } from '@/components/ui/table'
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
import { cn } from '@/lib/utils/cn'
import { formatCentimes, formatShortDate } from '@/lib/utils/formatting'
import { isActiveRegistration } from '@/lib/utils/registration-status'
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
  const [detailOpen, setDetailOpen] = useState(false)
  const [editFieldsOpen, setEditFieldsOpen] = useState(false)
  const [changeTeamOpen, setChangeTeamOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [refundOpen, setRefundOpen] = useState(false)

  const isTeam = tournament.format === TournamentFormat.TEAM
  const isActive = isActiveRegistration(registration.status)
  const canRefund =
    registration.paymentStatus === PaymentStatus.PAID ||
    registration.paymentStatus === PaymentStatus.FORFEITED
  const displayName = registration.user.displayName || registration.user.name
  const fieldValues = parseFieldValues(registration.fieldValues)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-zinc-400 hover:text-zinc-200"
            aria-label={`Actions pour ${displayName}`}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="border-white/10 bg-zinc-950"
        >
          <DropdownMenuItem onSelect={() => setDetailOpen(true)}>
            <ReceiptText />
            Voir le détail et les paiements
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_USER_DETAIL(registration.user.id)}>
              <UserRound />
              Voir l'utilisateur
            </Link>
          </DropdownMenuItem>
          {registration.team && (
            <DropdownMenuItem asChild>
              <Link
                href={ROUTES.ADMIN_TEAM_DETAIL(
                  tournament.slug,
                  registration.team.id,
                )}
              >
                <Shield />
                Voir l'équipe
              </Link>
            </DropdownMenuItem>
          )}
          {isActive && (fields.length > 0 || isTeam) && (
            <DropdownMenuSeparator className="bg-white/5" />
          )}
          {isActive && fields.length > 0 && (
            <DropdownMenuItem onSelect={() => setEditFieldsOpen(true)}>
              <Pencil />
              Modifier les champs
            </DropdownMenuItem>
          )}
          {isActive && isTeam && (
            <DropdownMenuItem onSelect={() => setChangeTeamOpen(true)}>
              <ArrowRightLeft />
              Changer d'équipe
            </DropdownMenuItem>
          )}
          {(canRefund || isActive) && (
            <DropdownMenuSeparator className="bg-white/5" />
          )}
          {canRefund && (
            <DropdownMenuItem onSelect={() => setRefundOpen(true)}>
              <RefreshCw />
              Rembourser
            </DropdownMenuItem>
          )}
          {isActive && (
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setDeleteOpen(true)}
            >
              <Trash2 />
              Annuler l'inscription
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <RegistrationDetailSheet
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title={displayName}
        description={
          registration.team
            ? `Inscription à ${tournament.title}, équipe ${registration.team.name}.`
            : `Inscription à ${tournament.title}.`
        }
        status={registration.status}
        paymentStatus={registration.paymentStatus}
        createdAt={registration.createdAt}
        fields={fields.map(field => ({
          label: field.label,
          value:
            fieldValues[field.label] === undefined
              ? ''
              : String(fieldValues[field.label]),
        }))}
        payments={registration.payments}
      />
      {fields.length > 0 && (
        <EditFieldsDialog
          open={editFieldsOpen}
          onOpenChange={setEditFieldsOpen}
          registration={registration}
          fields={fields}
        />
      )}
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
      <TableRow
        className={cn(
          'border-white/5',
          // Cancelled and expired rows stay readable but step back; the menu keeps full contrast.
          !isActiveRegistration(registration.status) &&
            '[&>td:not(:last-child)]:opacity-60',
        )}
      >
        <TableCell className="hidden w-8 sm:table-cell">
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
          {/* Columns hidden on small screens are summarised under the name. */}
          {(isPaid || registration.team) && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5 sm:hidden">
              {isPaid && (
                <StatusBadge
                  meta={PAYMENT_STATUS_META[registration.paymentStatus]}
                />
              )}
              {registration.team && (
                <span className="text-xs text-zinc-400">
                  {registration.team.name}
                </span>
              )}
            </div>
          )}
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
                <Link
                  href={ROUTES.ADMIN_TEAM_DETAIL(
                    tournament.slug,
                    registration.team.id,
                  )}
                  className="text-sm text-zinc-300 transition-colors hover:text-blue-300"
                >
                  {registration.team.name}
                </Link>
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
            <div className="flex flex-col items-start gap-1">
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
        <TableCell className="hidden whitespace-nowrap text-sm tabular-nums text-zinc-400 lg:table-cell">
          {formatShortDate(registration.createdAt)}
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
