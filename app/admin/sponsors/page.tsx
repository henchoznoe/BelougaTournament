/**
 * File: app/admin/sponsors/page.tsx
 * Description: Admin page for managing sponsors.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { Handshake, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import { SponsorsList } from '@/components/admin/sponsors/sponsors-list'
import { AdminContentLayout } from '@/components/admin/ui/admin-content-layout'
import { AdminLink as PendingLink } from '@/components/admin/ui/admin-link'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/config/routes'
import { getAllSponsors } from '@/lib/services/sponsors'

export const metadata: Metadata = {
  title: 'Sponsors',
}

const AdminSponsorsPage = async () => {
  const sponsors = await getAllSponsors()

  return (
    <AdminContentLayout
      segments={[{ label: 'Sponsors' }]}
      icon={Handshake}
      title="Sponsors"
      subtitle="Les sponsors actifs sont affichés sur le site public."
      headerRight={
        <Button asChild>
          <PendingLink href={ROUTES.ADMIN_SPONSOR_NEW}>
            <Plus />
            Créer un sponsor
          </PendingLink>
        </Button>
      }
    >
      <SponsorsList sponsors={sponsors} />
    </AdminContentLayout>
  )
}

export default AdminSponsorsPage
