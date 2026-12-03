/**
 * File: components/admin/ui/status-badge.tsx
 * Description: Admin status pill. Its colour comes from a semantic tone so one meaning keeps one colour.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import type { ReactNode } from 'react'
import type {
  StatusMeta,
  StatusTone,
} from '@/lib/config/constants/admin-labels'
import { cn } from '@/lib/utils/cn'

export const STATUS_TONE_CLASSES: Record<StatusTone, string> = {
  positive: 'bg-emerald-500/10 text-emerald-400',
  attention: 'bg-amber-500/10 text-amber-400',
  danger: 'bg-red-500/10 text-red-400',
  neutral: 'bg-zinc-500/10 text-zinc-400',
  info: 'bg-sky-500/10 text-sky-400',
  donation: 'bg-violet-500/10 text-violet-400',
  brand: 'bg-brand/10 text-blue-300',
}

const SIZE_CLASSES = {
  sm: 'gap-1 px-2 py-0.5 text-[11px]',
  md: 'gap-1.5 px-2.5 py-0.5 text-xs',
} as const

interface StatusBadgeProps {
  /** Label and tone, usually taken from a map in `admin-labels.ts`. */
  meta: StatusMeta
  size?: keyof typeof SIZE_CLASSES
  icon?: ReactNode
  className?: string
}

export const StatusBadge = ({
  meta,
  size = 'sm',
  icon,
  className,
}: StatusBadgeProps) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-semibold [&_svg]:size-3',
      SIZE_CLASSES[size],
      STATUS_TONE_CLASSES[meta.tone],
      className,
    )}
  >
    {icon}
    {meta.label}
  </span>
)
