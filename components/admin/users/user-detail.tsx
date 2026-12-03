/**
 * File: components/admin/users/user-detail.tsx
 * Description: User detail view with profile info, stats summary, and registrations table.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  Calendar,
  Clock,
  CreditCard,
  Info,
  Mail,
  OctagonX,
  ReceiptText,
  Swords,
  Trophy,
  User,
} from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import { RegistrationDetailSheet } from '@/components/admin/ui/registration-detail-sheet'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { Button } from '@/components/ui/button'
import { PendingLink as Link } from '@/components/ui/pending-link'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  PAYMENT_STATUS_META,
  REGISTRATION_STATUS_META,
  TOURNAMENT_FORMAT_LABELS,
} from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import type { UserDetail as UserDetailType } from '@/lib/types/user'
import { cn } from '@/lib/utils/cn'
import {
  formatCentimes,
  formatDate,
  formatDateTime,
} from '@/lib/utils/formatting'
import { summarizeKeptPayments } from '@/lib/utils/payment-summary'
import { isActiveRegistration } from '@/lib/utils/registration-status'
import { isUserBanned } from './user-detail-actions'

// ─── Helpers ─────────────────────────────────────────────────────────────────

// ─── Stats Summary ───────────────────────────────────────────────────────────

interface StatsSummaryProps {
  user: UserDetailType
}

const StatsSummary = ({ user }: StatsSummaryProps) => {
  const stats = useMemo(() => {
    const regs = user.registrations
    // Counts money the org actually kept: PAID + FORFEITED (waived refund).
    const { total: totalPaid, currencies } = summarizeKeptPayments(
      regs.flatMap(r => r.payments),
    )
    return {
      total: regs.filter(reg => isActiveRegistration(reg.status)).length,
      totalPaid,
      currencies,
    }
  }, [user.registrations])

  const STAT_ITEMS = [
    {
      icon: Trophy,
      label: 'Inscriptions en cours',
      value: stats.total.toString(),
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      icon: CreditCard,
      label: 'Total payé',
      value:
        stats.totalPaid > 0
          ? stats.currencies
              .map(c => formatCentimes(stats.totalPaid, c))
              .join(', ')
          : '—',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {STAT_ITEMS.map(item => (
        <div
          key={item.label}
          className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/2 p-4 backdrop-blur-sm"
        >
          <div className={cn('rounded-lg p-2', item.bg)}>
            <item.icon className={cn('size-4', item.color)} />
          </div>
          <div>
            <p className="text-lg font-bold text-white">{item.value}</p>
            <p className="text-xs text-zinc-500">{item.label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Registration Detail ─────────────────────────────────────────────────────

const RegistrationDetailButton = ({
  registration,
  userName,
}: {
  registration: UserDetailType['registrations'][number]
  userName: string
}) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-zinc-400 hover:text-zinc-200"
        onClick={() => setOpen(true)}
        aria-label={`Détail de l'inscription à ${registration.tournament.title}`}
      >
        <ReceiptText />
      </Button>
      <RegistrationDetailSheet
        open={open}
        onOpenChange={setOpen}
        title={registration.tournament.title}
        description={`Inscription de ${userName}.`}
        status={registration.status}
        paymentStatus={registration.paymentStatus}
        createdAt={registration.createdAt}
        payments={registration.payments}
        links={
          <Button variant="outline" size="sm" asChild>
            <Link
              href={ROUTES.ADMIN_TOURNAMENT_TAB(
                registration.tournament.slug,
                'registrations',
              )}
            >
              Voir les inscriptions du tournoi
            </Link>
          </Button>
        }
      />
    </>
  )
}

// ─── Registrations Table ─────────────────────────────────────────────────────

interface RegistrationsTableProps {
  user: UserDetailType
  registrations: UserDetailType['registrations']
  title: string
  description: string
  emptyMessage: string
}

const RegistrationsTable = ({
  user,
  registrations,
  title,
  description,
  emptyMessage,
}: RegistrationsTableProps) => {
  return (
    <section className="glass rounded-2xl" aria-label={title}>
      <div className="border-b border-white/5 px-6 py-4">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <Swords className="size-4 text-blue-400" aria-hidden="true" />
          {title}
        </h2>
        <p className="mt-1 text-xs text-zinc-400">{description}</p>
      </div>
      {registrations.length === 0 ? (
        <p className="px-6 py-6 text-sm text-zinc-400">{emptyMessage}</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-zinc-400">Tournoi</TableHead>
                <TableHead className="hidden text-zinc-400 sm:table-cell">
                  Équipe
                </TableHead>
                <TableHead className="text-zinc-400">Inscription</TableHead>
                <TableHead className="text-zinc-400">Paiement</TableHead>
                <TableHead className="hidden text-zinc-400 md:table-cell">
                  Montant
                </TableHead>
                <TableHead className="hidden text-zinc-400 lg:table-cell">
                  Date
                </TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Détail</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registrations.map(reg => (
                <TableRow key={reg.id} className="border-white/5">
                  <TableCell>
                    <Link
                      href={ROUTES.ADMIN_TOURNAMENT_DETAIL(reg.tournament.slug)}
                      className="font-medium text-zinc-200 transition-colors hover:text-blue-400"
                    >
                      {reg.tournament.title}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden text-sm text-zinc-400 sm:table-cell">
                    {reg.team ? (
                      <Link
                        href={ROUTES.ADMIN_TEAM_DETAIL(
                          reg.tournament.slug,
                          reg.team.id,
                        )}
                        className="transition-colors hover:text-blue-300"
                      >
                        {reg.team.name}
                      </Link>
                    ) : (
                      TOURNAMENT_FORMAT_LABELS[reg.tournament.format]
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge meta={REGISTRATION_STATUS_META[reg.status]} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      meta={PAYMENT_STATUS_META[reg.paymentStatus]}
                    />
                  </TableCell>
                  <TableCell className="hidden text-sm text-zinc-400 md:table-cell">
                    {reg.entryFeeAmountSnapshot && reg.entryFeeCurrencySnapshot
                      ? formatCentimes(
                          reg.entryFeeAmountSnapshot,
                          reg.entryFeeCurrencySnapshot,
                        )
                      : '—'}
                  </TableCell>
                  <TableCell className="hidden text-sm text-zinc-400 lg:table-cell">
                    {formatDate(reg.createdAt)}
                  </TableCell>
                  <TableCell>
                    <RegistrationDetailButton
                      registration={reg}
                      userName={user.displayName || user.name}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  )
}

// ─── Main Detail Component ───────────────────────────────────────────────────

interface UserDetailProps {
  user: UserDetailType
}

export const UserDetail = ({ user }: UserDetailProps) => {
  const displayLabel = user.displayName || user.name
  const activeRegistrations = user.registrations.filter(reg =>
    isActiveRegistration(reg.status),
  )
  const pastRegistrations = user.registrations.filter(
    reg => !isActiveRegistration(reg.status),
  )

  return (
    <div className="space-y-6">
      {/* Top section: Avatar + Info cards */}
      <div className="grid gap-4 sm:grid-cols-[auto_1fr_1fr]">
        {/* Avatar card */}
        <div className="flex items-center justify-center rounded-2xl border border-white/5 bg-white/2 p-6 backdrop-blur-sm sm:w-40">
          {user.image ? (
            <Image
              src={user.image}
              alt={displayLabel}
              width={96}
              height={96}
              className="rounded-full"
            />
          ) : (
            <div className="flex size-24 items-center justify-center rounded-full bg-zinc-800 text-3xl font-bold text-zinc-400">
              {displayLabel.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Informations card */}
        <div className="rounded-2xl border border-white/5 bg-white/2 p-6 backdrop-blur-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Info className="size-4 text-blue-400" />
            Informations
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex items-start justify-between gap-2">
              <dt className="flex items-center gap-2 text-zinc-500">
                <User className="size-3.5" />
                Discord
              </dt>
              <dd className="text-right font-medium text-white">
                @{user.name}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-2">
              <dt className="flex items-center gap-2 text-zinc-500">
                <Mail className="size-3.5" />
                Email
              </dt>
              <dd className="text-right text-zinc-300">{user.email}</dd>
            </div>
            {isUserBanned(user) && (
              <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                <div className="flex items-center gap-2 text-red-400">
                  <OctagonX className="size-3.5" />
                  <span className="font-semibold text-xs uppercase tracking-wide">
                    Banni
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  {user.bannedUntil
                    ? `Jusqu'au ${formatDateTime(user.bannedUntil)}`
                    : 'Bannissement permanent'}
                </p>
                {user.banReason && (
                  <p className="mt-1 text-xs text-zinc-500 italic">
                    {user.banReason}
                  </p>
                )}
              </div>
            )}
          </dl>
        </div>

        {/* Dates card */}
        <div className="rounded-2xl border border-white/5 bg-white/2 p-6 backdrop-blur-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Calendar className="size-4 text-blue-400" />
            Dates
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex items-start justify-between gap-2">
              <dt className="flex items-center gap-2 text-zinc-500">
                <Calendar className="size-3.5" />
                Membre depuis
              </dt>
              <dd className="text-right font-medium text-white">
                {formatDate(user.createdAt)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-2">
              <dt className="flex items-center gap-2 text-zinc-500">
                <Clock className="size-3.5" />
                Dernier accès
              </dt>
              <dd className="text-right text-zinc-300">
                {user.lastSeenAt ? formatDateTime(user.lastSeenAt) : 'Jamais'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Stats summary */}
      <StatsSummary user={user} />

      <RegistrationsTable
        user={user}
        registrations={activeRegistrations}
        title="Inscriptions en cours"
        description="Tournois auxquels l'utilisateur participe ou dont le paiement est en attente."
        emptyMessage="Aucune inscription en cours."
      />
      {pastRegistrations.length > 0 && (
        <RegistrationsTable
          user={user}
          registrations={pastRegistrations}
          title="Historique"
          description="Inscriptions annulées ou expirées, avec leur paiement. Ouvrez le détail pour voir ce qui a été payé ou remboursé."
          emptyMessage="Aucune inscription passée."
        />
      )}
    </div>
  )
}
