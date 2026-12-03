/**
 * File: components/admin/tournaments/tournaments-list.tsx
 * Description: Client component displaying the tournaments table with search, status filter, sortable columns, and pagination.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { Plus, Search } from 'lucide-react'
import { useMemo } from 'react'
import { useClientPagination } from '@/components/admin/hooks/use-client-pagination'
import { useListQuery } from '@/components/admin/hooks/use-list-query'
import {
  applySortToList,
  useListSort,
} from '@/components/admin/hooks/use-list-sort'
import { TournamentActionsDropdown } from '@/components/admin/tournaments/tournament-actions-dropdown'
import { TournamentStatusBadge } from '@/components/admin/tournaments/tournament-status-badge'
import { AdminPagination } from '@/components/admin/ui/admin-pagination'
import { PendingTableRow } from '@/components/admin/ui/pending-table-row'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PendingLink as Link } from '@/components/ui/pending-link'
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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ADMIN_PAGE_SIZES } from '@/lib/config/constants'
import { TOURNAMENT_FORMAT_LABELS } from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import type { TournamentListItem } from '@/lib/types/tournament'
import {
  formatCentimes,
  formatShortDate,
  pluralize,
} from '@/lib/utils/formatting'
import {
  RegistrationType,
  TournamentFormat,
  TournamentStatus,
} from '@/prisma/generated/prisma/enums'

const SORT_KEYS = [
  'title',
  'format',
  'registrationType',
  'startDate',
  'registrations',
  'status',
] as const

const PAGE_SIZE = ADMIN_PAGE_SIZES.TOURNAMENTS

type StatusFilter = 'all' | TournamentStatus

const isStatusFilter = (val: string): val is StatusFilter =>
  val === 'all' || (Object.values(TournamentStatus) as string[]).includes(val)

type SortKey =
  | 'title'
  | 'format'
  | 'registrationType'
  | 'startDate'
  | 'registrations'
  | 'status'

interface TournamentsListProps {
  tournaments: TournamentListItem[]
}

/** Default sort: most recent start date first. */
const defaultSort = (a: TournamentListItem, b: TournamentListItem): number => {
  return new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
}

const STATUS_ORDER: Record<TournamentStatus, number> = {
  [TournamentStatus.DRAFT]: 0,
  [TournamentStatus.PUBLISHED]: 1,
  [TournamentStatus.ARCHIVED]: 2,
} as const

const compareValues = (
  a: TournamentListItem,
  b: TournamentListItem,
  key: SortKey,
): number => {
  switch (key) {
    case 'title':
      return a.title.localeCompare(b.title)
    case 'format': {
      const aLabel = TOURNAMENT_FORMAT_LABELS[a.format]
      const bLabel = TOURNAMENT_FORMAT_LABELS[b.format]
      return aLabel.localeCompare(bLabel)
    }
    case 'registrationType': {
      const aVal = a.registrationType === RegistrationType.PAID ? 1 : 0
      const bVal = b.registrationType === RegistrationType.PAID ? 1 : 0
      return aVal - bVal
    }
    case 'startDate':
      return new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    case 'registrations':
      return a._count.registrations - b._count.registrations
    case 'status':
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
    default:
      return 0
  }
}

const formatRegistrationType = (t: TournamentListItem): string => {
  if (t.registrationType === RegistrationType.FREE) return 'Gratuit'
  const amount = t.entryFeeAmount
    ? formatCentimes(t.entryFeeAmount, t.entryFeeCurrency ?? '')
    : '?'
  return `Payant (${amount})`.trim()
}

export const TournamentsList = ({ tournaments }: TournamentsListProps) => {
  const [search, setSearch] = useListQuery<string>('search', '')
  const [statusFilter, setStatusFilter] = useListQuery<StatusFilter>(
    'status',
    'all',
    isStatusFilter,
  )

  const { paginate, resetPage } =
    useClientPagination<TournamentListItem>(PAGE_SIZE)
  const { sort, handleSort, sortIndicator } = useListSort<SortKey>(
    resetPage,
    SORT_KEYS,
  )

  const filtered = useMemo(() => {
    let items = tournaments

    if (statusFilter !== 'all') {
      items = items.filter(t => t.status === statusFilter)
    }

    if (search) {
      const searchQuery = search.toLowerCase()
      items = items.filter(
        t =>
          t.title.toLowerCase().includes(searchQuery) ||
          t.slug.toLowerCase().includes(searchQuery) ||
          t.games.some(g => g.toLowerCase().includes(searchQuery)),
      )
    }

    return applySortToList(items, sort, compareValues, defaultSort)
  }, [tournaments, search, statusFilter, sort])

  const {
    page,
    totalPages,
    paginated,
    rangeStart,
    rangeEnd,
    total,
    prevPage,
    nextPage,
  } = paginate(filtered)

  const handleSearch = (value: string) => {
    setSearch(value)
    resetPage()
  }

  const handleStatusFilter = (value: string) => {
    if (isStatusFilter(value)) setStatusFilter(value)
    resetPage()
  }

  const draftCount = tournaments.filter(
    t => t.status === TournamentStatus.DRAFT,
  ).length
  const publishedCount = tournaments.filter(
    t => t.status === TournamentStatus.PUBLISHED,
  ).length
  const archivedCount = tournaments.filter(
    t => t.status === TournamentStatus.ARCHIVED,
  ).length

  return (
    <>
      {/* Search + status filter + create button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="Rechercher un tournoi..."
            aria-label="Rechercher un tournoi"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="border-white/10 bg-white/5 pl-9 text-zinc-200 placeholder:text-zinc-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={handleStatusFilter}>
            <SelectTrigger
              aria-label="Filtrer par statut"
              className="w-28 border-white/10 bg-white/5 text-zinc-200"
            >
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent className="border-white/10 bg-zinc-950">
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value={TournamentStatus.DRAFT}>Brouillon</SelectItem>
              <SelectItem value={TournamentStatus.PUBLISHED}>Publié</SelectItem>
              <SelectItem value={TournamentStatus.ARCHIVED}>Archivé</SelectItem>
            </SelectContent>
          </Select>
          <Button
            asChild
            className="gap-2 bg-blue-600 text-white hover:bg-blue-500"
          >
            <Link href={ROUTES.ADMIN_TOURNAMENT_NEW}>
              <Plus className="size-4" />
              Créer
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats line */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
        <span className="mr-2">
          {tournaments.length} tournoi{pluralize(tournaments.length)}
        </span>

        <span className="text-amber-400">
          {draftCount} brouillon{pluralize(draftCount)}
        </span>

        <span className="text-emerald-400">
          {publishedCount} publié{pluralize(publishedCount)}
        </span>

        <span className="text-zinc-400">
          {archivedCount} archivé{pluralize(archivedCount)}
        </span>
      </div>

      {/* Table or empty state */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-white/2 p-8 text-center backdrop-blur-sm">
          <p className="text-sm text-zinc-400">
            {search || statusFilter !== 'all'
              ? 'Aucun tournoi trouvé pour ces critères.'
              : 'Aucun tournoi pour le moment.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/5 bg-white/2 backdrop-blur-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead
                  className="cursor-pointer select-none text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-300"
                  onSort={() => handleSort('title')}
                  sortDirection={
                    sort.key === 'title' ? sort.direction : undefined
                  }
                >
                  Tournoi {sortIndicator('title')}
                </TableHead>
                <TableHead
                  className="hidden cursor-pointer select-none text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-300 sm:table-cell"
                  onSort={() => handleSort('format')}
                  sortDirection={
                    sort.key === 'format' ? sort.direction : undefined
                  }
                >
                  Format {sortIndicator('format')}
                </TableHead>
                <TableHead
                  className="hidden cursor-pointer select-none text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-300 md:table-cell"
                  onSort={() => handleSort('registrationType')}
                  sortDirection={
                    sort.key === 'registrationType' ? sort.direction : undefined
                  }
                >
                  Type {sortIndicator('registrationType')}
                </TableHead>
                <TableHead
                  className="hidden cursor-pointer select-none text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-300 md:table-cell"
                  onSort={() => handleSort('startDate')}
                  sortDirection={
                    sort.key === 'startDate' ? sort.direction : undefined
                  }
                >
                  Date de début {sortIndicator('startDate')}
                </TableHead>
                <TableHead
                  className="hidden cursor-pointer select-none text-center text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-300 lg:table-cell"
                  onSort={() => handleSort('registrations')}
                  sortDirection={
                    sort.key === 'registrations' ? sort.direction : undefined
                  }
                >
                  Inscriptions {sortIndicator('registrations')}
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-300"
                  onSort={() => handleSort('status')}
                  sortDirection={
                    sort.key === 'status' ? sort.direction : undefined
                  }
                >
                  Statut {sortIndicator('status')}
                </TableHead>
                <TableHead className="w-10 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map(tournament => (
                <PendingTableRow
                  key={tournament.id}
                  href={ROUTES.ADMIN_TOURNAMENT_DETAIL(tournament.slug)}
                >
                  {/* Title & game */}
                  <TableCell>
                    <div className="min-w-0">
                      <Link
                        href={ROUTES.ADMIN_TOURNAMENT_DETAIL(tournament.slug)}
                        className="inline-flex items-center text-sm font-semibold text-white hover:text-blue-300 group-data-[pending=true]/row:after:content-['…']"
                      >
                        {tournament.title}
                      </Link>
                      <p className="mt-1 text-xs text-zinc-400 md:hidden">
                        {formatShortDate(tournament.startDate)} ·{' '}
                        {formatRegistrationType(tournament)}
                      </p>
                      {tournament.games.length > 0 && (
                        <p className="truncate text-xs text-zinc-400">
                          {tournament.games.join(', ')}
                        </p>
                      )}
                    </div>
                  </TableCell>

                  {/* Format */}
                  <TableCell className="hidden whitespace-nowrap sm:table-cell">
                    <span className="text-xs text-zinc-400">
                      {TOURNAMENT_FORMAT_LABELS[tournament.format]}
                      {tournament.format === TournamentFormat.TEAM &&
                        ` (${tournament.teamSize.toString()})`}
                    </span>
                  </TableCell>

                  {/* Registration type */}
                  <TableCell className="hidden whitespace-nowrap md:table-cell">
                    <span className="text-xs text-zinc-400">
                      {formatRegistrationType(tournament)}
                    </span>
                  </TableCell>

                  {/* Start date */}
                  <TableCell className="hidden whitespace-nowrap md:table-cell">
                    <span className="text-xs text-zinc-400">
                      {formatShortDate(tournament.startDate)}
                    </span>
                  </TableCell>

                  {/* Registration count */}
                  <TableCell className="hidden text-center lg:table-cell">
                    <span className="text-xs text-zinc-400">
                      {tournament._count.registrations.toString()}
                      {tournament.maxTeams &&
                        ` / ${tournament.maxTeams.toString()}`}
                    </span>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <TournamentStatusBadge status={tournament.status} />
                  </TableCell>

                  {/* Actions */}
                  <TableCell onClick={e => e.stopPropagation()}>
                    <TournamentActionsDropdown tournament={tournament} />
                  </TableCell>
                </PendingTableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      <AdminPagination
        page={page}
        totalPages={totalPages}
        onPrev={prevPage}
        onNext={nextPage}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        total={total}
      />
    </>
  )
}
