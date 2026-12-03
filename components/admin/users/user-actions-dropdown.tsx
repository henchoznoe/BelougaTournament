/**
 * File: components/admin/users/user-actions-dropdown.tsx
 * Description: Dropdown menu with quick actions for each user row in the admin users table.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  Ban,
  Eye,
  MoreHorizontal,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Unlock,
} from 'lucide-react'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import {
  getUserActionCopy,
  type UserConfirmAction,
} from '@/components/admin/users/user-action-copy'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  deleteUser,
  demoteAdmin,
  promoteToAdmin,
  unbanUser,
} from '@/lib/actions/users'
import { ROUTES } from '@/lib/config/routes'
import type { ActionState } from '@/lib/types/actions'
import type { UserRow } from '@/lib/types/user'
import { Role } from '@/prisma/generated/prisma/enums'
import { BanDialog } from './ban-dialog'

interface UserActionsDropdownProps {
  user: UserRow
  viewerIsSuperAdmin: boolean
}

/** Returns true when a user row has an active ban (not expired). */
const isRowBanned = (user: UserRow): boolean => {
  if (!user.bannedAt) return false
  if (!user.bannedUntil) return true
  return user.bannedUntil > new Date()
}

export const UserActionsDropdown = ({
  user,
  viewerIsSuperAdmin,
}: UserActionsDropdownProps) => {
  const [isPending, startTransition] = useTransition()
  const [confirmAction, setConfirmAction] = useState<UserConfirmAction | null>(
    null,
  )
  const [banOpen, setBanOpen] = useState(false)

  const banned = isRowBanned(user)
  const canPromoteToAdmin = viewerIsSuperAdmin && user.role === Role.USER
  const canDemoteAdmin = viewerIsSuperAdmin && user.role === Role.ADMIN
  const canDelete = viewerIsSuperAdmin && user.role === Role.USER
  const canBan = user.role === Role.USER && !banned
  const canUnban = user.role === Role.USER && banned

  const hasRoleActions = canPromoteToAdmin || canDemoteAdmin
  const hasBanActions = canBan || canUnban

  const executeAction = (action: UserConfirmAction) => {
    startTransition(async () => {
      let result: ActionState

      switch (action) {
        case 'promote':
          result = await promoteToAdmin({ userId: user.id })
          break
        case 'demote':
          result = await demoteAdmin({ userId: user.id })
          break
        case 'delete':
          result = await deleteUser({ userId: user.id })
          break
        case 'unban':
          result = await unbanUser({ userId: user.id })
          break
      }

      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }

      setConfirmAction(null)
    })
  }

  const displayName = user.displayName || user.name
  const copy = confirmAction
    ? getUserActionCopy(confirmAction, displayName)
    : null

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions pour ${user.displayName || user.name}`}
            className="text-zinc-400 hover:text-zinc-200"
            onClick={e => e.stopPropagation()}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="border-white/10 bg-zinc-950"
          onClick={e => e.stopPropagation()}
        >
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_USER_DETAIL(user.id)}>
              <Eye className="size-4" />
              Voir l'utilisateur
            </Link>
          </DropdownMenuItem>

          {hasRoleActions && (
            <>
              <DropdownMenuSeparator className="bg-white/5" />
              {canPromoteToAdmin && (
                <DropdownMenuItem onClick={() => setConfirmAction('promote')}>
                  <ShieldCheck />
                  Promouvoir admin
                </DropdownMenuItem>
              )}
              {canDemoteAdmin && (
                <DropdownMenuItem onClick={() => setConfirmAction('demote')}>
                  <ShieldOff />
                  Retirer le rôle admin
                </DropdownMenuItem>
              )}
            </>
          )}

          {hasBanActions && (
            <>
              <DropdownMenuSeparator className="bg-white/5" />
              {canBan && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setBanOpen(true)}
                >
                  <Ban className="size-4" />
                  Bannir
                </DropdownMenuItem>
              )}
              {canUnban && (
                <DropdownMenuItem onClick={() => setConfirmAction('unban')}>
                  <Unlock className="size-4" />
                  Lever le bannissement
                </DropdownMenuItem>
              )}
            </>
          )}

          {canDelete && (
            <>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setConfirmAction('delete')}
              >
                <Trash2 />
                Supprimer l'utilisateur
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Ban dialog (quick ban from table row) */}
      <BanDialog user={user} open={banOpen} onOpenChange={setBanOpen} />

      <ConfirmDialog
        open={confirmAction !== null}
        onOpenChange={open => !open && setConfirmAction(null)}
        title={copy?.title ?? ''}
        description={copy?.description ?? ''}
        consequences={copy?.consequences}
        tone={copy?.tone}
        confirmLabel={copy?.confirmLabel ?? ''}
        onConfirm={() => confirmAction && executeAction(confirmAction)}
        isPending={isPending}
      />
    </>
  )
}
