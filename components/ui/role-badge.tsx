/**
 * File: components/ui/role-badge.tsx
 * Description: Shared role badge component for displaying user role labels with consistent styling.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { ShieldAlert, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { ROLE_META } from '@/lib/config/constants/admin-labels'
import { Role } from '@/prisma/generated/prisma/enums'

interface RoleBadgeProps {
  role: Role
  size?: 'sm' | 'md'
}

const ROLE_ICONS: Partial<Record<Role, ReactNode>> = {
  [Role.SUPER_ADMIN]: <ShieldAlert aria-hidden="true" />,
  [Role.ADMIN]: <ShieldCheck aria-hidden="true" />,
}

export const RoleBadge = ({ role, size = 'sm' }: RoleBadgeProps) => (
  <StatusBadge meta={ROLE_META[role]} size={size} icon={ROLE_ICONS[role]} />
)
