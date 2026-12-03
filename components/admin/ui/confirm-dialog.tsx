/**
 * File: components/admin/ui/confirm-dialog.tsx
 * Description: Shared admin confirmation dialog. States the consequences, stays open while the action runs.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** One sentence saying what the action does. */
  description: ReactNode
  /** Extra consequences, shown as a list (refunds, team changes, irreversibility). */
  consequences?: ReactNode[]
  /** Repeats the action verb, e.g. "Supprimer le tournoi". */
  confirmLabel: string
  onConfirm: () => void
  isPending?: boolean
  /** `danger` for anything that removes, cancels or bans. */
  tone?: 'default' | 'danger'
  /** Set to block the action and say why (the confirm button is disabled). */
  blockedReason?: ReactNode
}

export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  consequences,
  confirmLabel,
  onConfirm,
  isPending = false,
  tone = 'default',
  blockedReason,
}: ConfirmDialogProps) => {
  const visibleConsequences = consequences?.filter(Boolean) ?? []

  return (
    <AlertDialog
      open={open}
      onOpenChange={next => {
        if (!isPending) onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {visibleConsequences.length > 0 && (
          <ul className="space-y-1.5 text-sm text-zinc-300">
            {visibleConsequences.map((item, index) => (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: static list built per render
                key={index}
                className="flex gap-2 before:mt-2 before:size-1 before:shrink-0 before:rounded-full before:bg-zinc-500"
              >
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {blockedReason && (
          <p
            role="alert"
            className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-sm text-amber-300"
          >
            {blockedReason}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Fermer</AlertDialogCancel>
          <AlertDialogAction
            variant={tone === 'danger' ? 'destructive' : 'default'}
            disabled={isPending || Boolean(blockedReason)}
            onClick={event => {
              // Keep the dialog open until the caller closes it after the action.
              event.preventDefault()
              onConfirm()
            }}
          >
            {isPending && <Loader2 className="animate-spin" />}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
