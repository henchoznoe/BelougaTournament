/**
 * File: app/admin/page.tsx
 * Description: Admin dashboard page with overview stats.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { LayoutDashboard, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { DashboardPayments } from '@/components/admin/dashboard/dashboard-payments'
import {
  DashboardRecentRegistrations,
  DashboardRecentVisits,
} from '@/components/admin/dashboard/dashboard-recent'
import { DashboardStatsCards } from '@/components/admin/dashboard/dashboard-stats'
import { AdminContentLayout } from '@/components/admin/ui/admin-content-layout'
import { AdminLink as PendingLink } from '@/components/admin/ui/admin-link'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/lib/config/routes'
import {
  getDashboardPaymentStats,
  getDashboardStats,
  getRecentRegistrations,
  getRecentVisits,
} from '@/lib/services/dashboard'

export const metadata: Metadata = {
  title: 'Tableau de bord',
}

const AdminDashboardPage = async () => {
  return (
    <AdminContentLayout
      segments={[]}
      icon={LayoutDashboard}
      title="Tableau de bord"
      subtitle="Ce qui se passe sur Belouga en ce moment : utilisateurs, finances et dernières inscriptions."
      headerRight={
        <Button asChild>
          <PendingLink href={ROUTES.ADMIN_TOURNAMENT_NEW}>
            <Plus />
            Créer un tournoi
          </PendingLink>
        </Button>
      }
    >
      <section aria-label="Synthèse de la plateforme">
        <Suspense fallback={<Skeleton className="h-40 w-full rounded-2xl" />}>
          <DashboardSummary />
        </Suspense>
      </section>
      <section aria-label="Paiements et revenus">
        <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
          <DashboardRevenue />
        </Suspense>
      </section>
      <section
        aria-label="Dernières inscriptions et activité"
        className="grid gap-6 lg:grid-cols-2"
      >
        <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
          <RecentRegistrations />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
          <RecentVisits />
        </Suspense>
      </section>
    </AdminContentLayout>
  )
}

// Resolve each widget during the request, outside the prerendered shell.
// The service cache still shares reads and expires after the relevant writes.
const DashboardSummary = async () => {
  await connection()
  return <DashboardStatsCards stats={await getDashboardStats()} />
}
const DashboardRevenue = async () => {
  await connection()
  return <DashboardPayments payments={await getDashboardPaymentStats()} />
}
const RecentRegistrations = async () => {
  await connection()
  return (
    <DashboardRecentRegistrations
      registrations={await getRecentRegistrations()}
    />
  )
}
const RecentVisits = async () => {
  await connection()
  return <DashboardRecentVisits visits={await getRecentVisits()} />
}

export default AdminDashboardPage
