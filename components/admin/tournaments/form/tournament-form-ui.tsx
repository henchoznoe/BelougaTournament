/**
 * File: components/admin/tournaments/form/tournament-form-ui.tsx
 * Description: Shared UI constants and small components for the tournament form sections.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { Lock } from 'lucide-react'
import {
  TOURNAMENT_FORM_SECTIONS,
  type TournamentFormSectionId,
} from '@/lib/config/constants/form-sections'

// ─── Styling constants ──────────────────────────────────────────────────────

export const INPUT_CLASSES =
  'h-11 rounded-xl border-white/15 bg-white/5 text-base sm:text-sm text-zinc-200 placeholder:text-zinc-400 focus-visible:border-blue-500/30 focus-visible:ring-blue-500/20'

export const LABEL_CLASSES = 'text-xs font-medium text-zinc-400'

export const SECTION_CLASSES = 'surface-card'

// ─── Section Header ─────────────────────────────────────────────────────────

interface SectionHeaderProps {
  icon: React.ComponentType<{ className?: string }>
  /** Title and hint come from the form table of contents, so both always match. */
  section: TournamentFormSectionId
}

export const SectionHeader = ({ icon: Icon, section }: SectionHeaderProps) => {
  const meta = TOURNAMENT_FORM_SECTIONS.find(item => item.id === section)
  return (
    <div className="mb-4 space-y-1">
      <h2 className="flex items-center gap-2 text-[15px] font-semibold text-white">
        <Icon className="size-4 text-blue-400" aria-hidden="true" />
        {meta?.label}
      </h2>
      {meta?.hint && (
        <p className="max-w-prose text-xs text-zinc-400">{meta.hint}</p>
      )}
    </div>
  )
}

// ─── Locked Field Indicator ─────────────────────────────────────────────────

export const LockedIndicator = () => (
  <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
    <Lock className="size-2.5" />
    Verrouillé
  </span>
)
