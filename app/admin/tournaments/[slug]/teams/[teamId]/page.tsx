/**
 * File: app/admin/tournaments/[slug]/teams/[teamId]/page.tsx
 * Description: Admin page for one team: members, their registration and payment, and team actions.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { Shield } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  DissolveTeamButton,
  RemoveTeamLogoButton,
  RenameTeamButton,
} from '@/components/admin/tournaments/team-actions'
import { TeamDetail } from '@/components/admin/tournaments/team-detail'
import { AdminContentLayout } from '@/components/admin/ui/admin-content-layout'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { teamCompletion } from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import {
  getRegistrations,
  getTeams,
  getTournamentBySlug,
} from '@/lib/services/tournaments-admin'
import { pluralize } from '@/lib/utils/formatting'
import { isActiveRegistration } from '@/lib/utils/registration-status'
import { TournamentFormat } from '@/prisma/generated/prisma/enums'

interface AdminTeamPageProps {
  params: Promise<{ slug: string; teamId: string }>
}

const loadTeam = async (slug: string, teamId: string) => {
  const tournament = await getTournamentBySlug(slug)
  if (!tournament || tournament.format !== TournamentFormat.TEAM) return null
  const teams = await getTeams(tournament.id)
  const team = teams.find(item => item.id === teamId)
  if (!team) return null
  return { tournament, team }
}

export const generateMetadata = async ({
  params,
}: AdminTeamPageProps): Promise<Metadata> => {
  const { slug, teamId } = await params
  const data = await loadTeam(slug, teamId)
  return { title: data ? data.team.name : 'Équipe introuvable' }
}

const AdminTeamPage = async ({ params }: AdminTeamPageProps) => {
  const { slug, teamId } = await params
  const data = await loadTeam(slug, teamId)

  if (!data) {
    notFound()
  }

  const { tournament, team } = data
  const registrations = await getRegistrations(tournament.id)
  const memberIds = new Set(team.members.map(member => member.user.id))
  const memberRegistrations = registrations.filter(
    registration =>
      memberIds.has(registration.user.id) &&
      isActiveRegistration(registration.status),
  )
  const teamsTabHref = ROUTES.ADMIN_TOURNAMENT_TAB(tournament.slug, 'teams')

  return (
    <AdminContentLayout
      segments={[
        { label: 'Tournois', href: ROUTES.ADMIN_TOURNAMENTS },
        {
          label: tournament.title,
          href: ROUTES.ADMIN_TOURNAMENT_DETAIL(tournament.slug),
        },
        { label: 'Équipes', href: teamsTabHref },
        { label: team.name },
      ]}
      icon={Shield}
      title={team.name}
      titleExtra={<StatusBadge meta={teamCompletion(team.isFull)} size="md" />}
      subtitle={`Équipe du tournoi ${tournament.title} : ${team.members.length} membre${pluralize(team.members.length)} sur ${tournament.teamSize}.`}
      headerRight={
        <>
          <RenameTeamButton team={team} />
          {team.logoUrl && <RemoveTeamLogoButton team={team} />}
          <DissolveTeamButton
            tournament={tournament}
            team={team}
            redirectTo={teamsTabHref}
            showLabel
          />
        </>
      }
    >
      <TeamDetail
        tournament={tournament}
        team={team}
        registrations={memberRegistrations}
      />
    </AdminContentLayout>
  )
}

export default AdminTeamPage
