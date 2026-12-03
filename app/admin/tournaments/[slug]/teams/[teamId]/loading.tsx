/**
 * File: app/admin/tournaments/[slug]/teams/[teamId]/loading.tsx
 * Description: Content loading state for the admin team page.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { AdminPageSkeleton } from '@/components/admin/ui/admin-page-skeleton'

export default function Loading() {
  return <AdminPageSkeleton variant="detail" />
}
