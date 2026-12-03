/**
 * File: components/admin/tournaments/tournament-registrations.tsx
 * Description: Admin registrations table with filters, pagination, and expandable field values.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { CreditCard, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useClientPagination } from '@/components/admin/hooks/use-client-pagination'
import { useListQuery } from '@/components/admin/hooks/use-list-query'
import { RegistrationRow } from '@/components/admin/tournaments/tournament-registration-row'
import { AdminPagination } from '@/components/admin/ui/admin-pagination'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ADMIN_PAGE_SIZES } from '@/lib/config/constants'
import { PAYMENT_STATUS_META } from '@/lib/config/constants/admin-labels'
import type {
  TeamItem,
  TournamentDetail,
  TournamentRegistrationItem,
} from '@/lib/types/tournament'
import { pluralize } from '@/lib/utils/formatting'
import {
  isRegistrationView,
  matchesRegistrationView,
  REGISTRATION_VIEW_LABELS,
  REGISTRATION_VIEWS,
  type RegistrationView,
} from '@/lib/utils/registration-status'
import { parseFieldValues } from '@/lib/utils/tournament-helpers'
import {
  PaymentStatus,
  RegistrationStatus,
  RegistrationType,
  TournamentFormat,
} from '@/prisma/generated/prisma/enums'

// ─── Constants ───────────────────────────────────────────────────────────────

const PAGE_SIZE = ADMIN_PAGE_SIZES.REGISTRATIONS

const EMPTY_VIEW_MESSAGES: Record<RegistrationView, string> = {
  active: "Aucune inscription active pour l'instant.",
  cancelled: 'Aucune inscription annulée.',
  expired: 'Aucune inscription expirée.',
  all: "Personne ne s'est encore inscrit à ce tournoi.",
}

/** Payment filters for a paid tournament (a free one has no payment column). */
const PAYMENT_FILTERS = [
  PaymentStatus.PAID,
  PaymentStatus.PENDING,
  PaymentStatus.UNPAID,
  PaymentStatus.FAILED,
  PaymentStatus.REFUNDED,
  PaymentStatus.FORFEITED,
] as const

type PaymentFilter = (typeof PAYMENT_FILTERS)[number] | 'all'

const isPaymentFilter = (value: string): value is PaymentFilter =>
  value === 'all' || (PAYMENT_FILTERS as readonly string[]).includes(value)

// ─── Main Component ──────────────────────────────────────────────────────────

interface TournamentRegistrationsProps {
  tournament: TournamentDetail
  registrations: TournamentRegistrationItem[]
  teams: TeamItem[]
}

export const TournamentRegistrations = ({
  tournament,
  registrations,
  teams,
}: TournamentRegistrationsProps) => {
  const [search, setSearch] = useListQuery<string>('search', '')
  const [view, setView] = useListQuery<RegistrationView>(
    'view',
    'active',
    isRegistrationView,
  )
  const [paymentFilter, setPaymentFilter] = useListQuery<PaymentFilter>(
    'payment',
    'all',
    isPaymentFilter,
  )
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const { paginate, resetPage } =
    useClientPagination<TournamentRegistrationItem>(PAGE_SIZE)

  const isTeam = tournament.format === TournamentFormat.TEAM
  const isPaid = tournament.registrationType === RegistrationType.PAID
  const fields = tournament.fields

  const viewCounts = useMemo(
    () =>
      Object.fromEntries(
        REGISTRATION_VIEWS.map(item => [
          item,
          registrations.filter(r => matchesRegistrationView(r.status, item))
            .length,
        ]),
      ) as Record<RegistrationView, number>,
    [registrations],
  )

  const filtered = useMemo(() => {
    let items = registrations.filter(r =>
      matchesRegistrationView(r.status, view),
    )
    if (search) {
      const searchQuery = search.toLowerCase()
      items = items.filter(
        r =>
          r.user.name.toLowerCase().includes(searchQuery) ||
          r.user.displayName.toLowerCase().includes(searchQuery) ||
          (r.team?.name.toLowerCase().includes(searchQuery) ?? false),
      )
    }
    if (paymentFilter !== 'all') {
      items = items.filter(r => r.paymentStatus === paymentFilter)
    }
    return items
  }, [registrations, search, view, paymentFilter])

  const { page, totalPages, paginated, prevPage, nextPage } = paginate(filtered)

  const hasExtraFilters = search !== '' || paymentFilter !== 'all'

  const handleSearch = (value: string) => {
    setSearch(value)
    resetPage()
  }

  const handleView = (value: string) => {
    if (isRegistrationView(value)) setView(value)
    resetPage()
  }

  const handlePaymentFilter = (value: string) => {
    if (isPaymentFilter(value)) setPaymentFilter(value)
    resetPage()
  }

  const clearFilters = () => {
    setSearch('')
    setPaymentFilter('all')
    resetPage()
  }

  const toggleExpanded = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id))
  }

  const pendingCount = registrations.filter(
    r => r.status === RegistrationStatus.PENDING,
  ).length

  return (
    <div className="space-y-4">
      {view === 'active' && pendingCount > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-300">
          <CreditCard className="size-4 shrink-0" aria-hidden="true" />
          {pendingCount} inscription{pluralize(pendingCount)} en attente de
          paiement. Elles expirent si le paiement n'aboutit pas.
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-xs flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <Input
            placeholder="Rechercher un joueur ou une équipe…"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="border-white/10 bg-white/5 pl-9 text-zinc-200 placeholder:text-zinc-400"
            aria-label="Rechercher un joueur ou une équipe"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={view} onValueChange={handleView}>
            <SelectTrigger
              aria-label="Inscriptions à afficher"
              className="w-40 border-white/10 bg-white/5 text-zinc-200"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-white/10 bg-zinc-950">
              {REGISTRATION_VIEWS.map(item => (
                <SelectItem key={item} value={item}>
                  {REGISTRATION_VIEW_LABELS[item]} ({viewCounts[item]})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isPaid && (
            <Select value={paymentFilter} onValueChange={handlePaymentFilter}>
              <SelectTrigger
                aria-label="Filtrer par paiement"
                className="w-44 border-white/10 bg-white/5 text-zinc-200"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-zinc-950">
                <SelectItem value="all">Tous les paiements</SelectItem>
                {PAYMENT_FILTERS.map(status => (
                  <SelectItem key={status} value={status}>
                    {PAYMENT_STATUS_META[status].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Count */}
      <p className="text-xs tabular-nums text-zinc-400">
        {filtered.length} inscription{pluralize(filtered.length)}
        {hasExtraFilters &&
          ` sur ${viewCounts[view]} (${REGISTRATION_VIEW_LABELS[view].toLowerCase()})`}
      </p>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="glass flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
          <p className="text-sm text-zinc-400">
            {hasExtraFilters
              ? 'Aucune inscription ne correspond à ces filtres.'
              : EMPTY_VIEW_MESSAGES[view]}
          </p>
          {hasExtraFilters && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Effacer les filtres
            </Button>
          )}
        </div>
      ) : (
        <div className="glass rounded-2xl">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="hidden w-8 sm:table-cell">
                    <span className="sr-only">Champs</span>
                  </TableHead>
                  <TableHead className="text-zinc-400">Joueur</TableHead>
                  {isTeam && (
                    <TableHead className="hidden text-zinc-400 md:table-cell">
                      Équipe
                    </TableHead>
                  )}
                  <TableHead className="text-zinc-400">Statut</TableHead>
                  {isPaid && (
                    <TableHead className="hidden text-zinc-400 sm:table-cell">
                      Paiement
                    </TableHead>
                  )}
                  <TableHead className="hidden text-zinc-400 lg:table-cell">
                    Inscrit le
                  </TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map(reg => {
                  const isExpanded = expandedId === reg.id
                  const hasFieldValues =
                    fields.length > 0 &&
                    Object.keys(parseFieldValues(reg.fieldValues)).length > 0
                  return (
                    <RegistrationRow
                      key={reg.id}
                      registration={reg}
                      tournament={tournament}
                      teams={teams}
                      fields={fields}
                      isTeam={isTeam}
                      isPaid={isPaid}
                      isExpanded={isExpanded}
                      hasFieldValues={hasFieldValues}
                      onToggleExpand={() => toggleExpanded(reg.id)}
                    />
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <AdminPagination
        page={page}
        totalPages={totalPages}
        onPrev={prevPage}
        onNext={nextPage}
      />
    </div>
  )
}
