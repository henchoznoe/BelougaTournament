/**
 * File: components/admin/tournaments/tournament-teams.tsx
 * Description: Admin teams tab with team cards, member actions, and team dissolution.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { Crown, Search, Shield, Users } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useMemo, useState } from 'react'
import {
  DissolveTeamButton,
  MemberActions,
} from '@/components/admin/tournaments/team-actions'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { Input } from '@/components/ui/input'
import { PendingLink as Link } from '@/components/ui/pending-link'
import { teamCompletion } from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import type { TeamItem, TournamentDetail } from '@/lib/types/tournament'
import { cn } from '@/lib/utils/cn'
import { formatDate, pluralize } from '@/lib/utils/formatting'

// ─── Team Card ───────────────────────────────────────────────────────────────

interface TeamCardProps {
  tournament: TournamentDetail
  team: TeamItem
}

const TeamCard = ({ tournament, team }: TeamCardProps) => {
  const memberCount = team.members.length

  return (
    <div className="rounded-2xl border border-white/5 bg-white/2 backdrop-blur-sm">
      {/* Card header */}
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'rounded-lg p-2',
              team.isFull ? 'bg-emerald-500/10' : 'bg-amber-500/10',
            )}
          >
            <Shield
              className={cn(
                'size-4',
                team.isFull ? 'text-emerald-400' : 'text-amber-400',
              )}
            />
          </div>
          <div>
            <h3 className="font-semibold text-white">
              <Link
                href={ROUTES.ADMIN_TEAM_DETAIL(tournament.slug, team.id)}
                className="transition-colors hover:text-blue-300"
              >
                {team.name}
              </Link>
            </h3>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="tabular-nums">
                {memberCount}/{tournament.teamSize} membre
                {pluralize(tournament.teamSize)}
              </span>
              <StatusBadge meta={teamCompletion(team.isFull)} />
            </div>
          </div>
        </div>
        <DissolveTeamButton tournament={tournament} team={team} />
      </div>

      {/* Members list */}
      <div className="divide-y divide-white/5">
        {team.members.map(member => {
          const displayName = member.user.displayName || member.user.name
          const isCaptain = team.captain.id === member.user.id

          return (
            <div
              key={member.id}
              className="flex items-center justify-between px-5 py-3"
            >
              <div className="flex items-center gap-3">
                {member.user.image ? (
                  <Image
                    src={member.user.image}
                    alt={displayName}
                    width={28}
                    height={28}
                    className="rounded-full"
                  />
                ) : (
                  <div className="flex size-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-zinc-400">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Link
                    href={ROUTES.ADMIN_USER_DETAIL(member.user.id)}
                    className="text-sm font-medium text-zinc-200 transition-colors hover:text-blue-400"
                  >
                    {displayName}
                  </Link>
                  {isCaptain && (
                    <StatusBadge
                      meta={{ label: 'Capitaine', tone: 'brand' }}
                      icon={<Crown aria-hidden="true" />}
                    />
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden text-xs text-zinc-600 lg:inline">
                  {formatDate(member.joinedAt)}
                </span>
                <MemberActions
                  tournament={tournament}
                  team={team}
                  member={member}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Card footer */}
      <div className="border-t border-white/5 px-5 py-2.5 text-xs text-zinc-600">
        Créée le {formatDate(team.createdAt)}
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

interface TournamentTeamsProps {
  tournament: TournamentDetail
  teams: TeamItem[]
}

export const TournamentTeams = ({
  tournament,
  teams,
}: TournamentTeamsProps) => {
  const [search, setSearch] = useState('')

  const handleSearch = useCallback((value: string) => {
    setSearch(value)
  }, [])

  const filtered = useMemo(() => {
    if (!search) return teams
    const searchQuery = search.toLowerCase()
    return teams.filter(
      t =>
        t.name.toLowerCase().includes(searchQuery) ||
        t.captain.displayName.toLowerCase().includes(searchQuery) ||
        t.captain.name.toLowerCase().includes(searchQuery) ||
        t.members.some(
          m =>
            m.user.displayName.toLowerCase().includes(searchQuery) ||
            m.user.name.toLowerCase().includes(searchQuery),
        ),
    )
  }, [teams, search])

  const fullCount = teams.filter(t => t.isFull).length
  const incompleteCount = teams.length - fullCount

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/2 px-4 py-2.5 backdrop-blur-sm">
          <Users className="size-4 text-blue-400" />
          <span className="text-sm text-zinc-300">
            {teams.length} équipe{pluralize(teams.length)}
          </span>
        </div>
        {fullCount > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/2 px-4 py-2.5 backdrop-blur-sm">
            <span className="size-2 rounded-full bg-emerald-400" />
            <span className="text-sm text-zinc-300">
              {fullCount} complète{pluralize(fullCount)}
            </span>
          </div>
        )}
        {incompleteCount > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/2 px-4 py-2.5 backdrop-blur-sm">
            <span className="size-2 rounded-full bg-amber-400" />
            <span className="text-sm text-zinc-300">
              {incompleteCount} incomplète{pluralize(incompleteCount)}
            </span>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
        <Input
          placeholder="Rechercher une équipe ou un joueur..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          className="pl-9"
          aria-label="Rechercher une équipe"
        />
      </div>

      {/* Count */}
      <p className="text-xs text-zinc-500">
        {filtered.length} équipe{pluralize(filtered.length)}
        {filtered.length !== teams.length && ` sur ${teams.length}`}
      </p>

      {/* Team cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-white/2 p-8 text-center backdrop-blur-sm">
          <p className="text-sm text-zinc-500">Aucune équipe trouvée.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map(team => (
            <TeamCard key={team.id} tournament={tournament} team={team} />
          ))}
        </div>
      )}
    </div>
  )
}
