/**
 * File: components/admin/tournaments/tournament-status-badge.tsx
 * Description: Reusable status badge for tournament statuses (DRAFT, PUBLISHED, ARCHIVED).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { StatusBadge } from '@/components/admin/ui/status-badge'
import { TOURNAMENT_STATUS_META } from '@/lib/config/constants/admin-labels'
import type { TournamentStatus } from '@/prisma/generated/prisma/enums'

interface TournamentStatusBadgeProps {
  status: TournamentStatus
}

export const TournamentStatusBadge = ({
  status,
}: TournamentStatusBadgeProps) => (
  <StatusBadge meta={TOURNAMENT_STATUS_META[status]} />
)
