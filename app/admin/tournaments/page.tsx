/**
 * File: app/admin/tournaments/page.tsx
 * Description: Admin page for listing and managing tournaments.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { Plus, Trophy } from 'lucide-react'
import type { Metadata } from 'next'
import { TournamentsList } from '@/components/admin/tournaments/tournaments-list'
import { AdminContentLayout } from '@/components/admin/ui/admin-content-layout'
import { AdminLink as PendingLink } from '@/components/admin/ui/admin-link'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/config/routes'
import { getTournaments } from '@/lib/services/tournaments-admin'

export const metadata: Metadata = {
  title: 'Tournois',
}

const AdminTournamentsPage = async () => {
  const tournaments = await getTournaments()

  return (
    <AdminContentLayout
      segments={[{ label: 'Tournois' }]}
      icon={Trophy}
      title="Tournois"
      subtitle="Créez, publiez et suivez vos tournois. Cliquez sur un tournoi pour gérer ses inscriptions et ses équipes."
      headerRight={
        <Button asChild>
          <PendingLink href={ROUTES.ADMIN_TOURNAMENT_NEW}>
            <Plus />
            Créer un tournoi
          </PendingLink>
        </Button>
      }
    >
      <TournamentsList tournaments={tournaments} />
    </AdminContentLayout>
  )
}

export default AdminTournamentsPage
