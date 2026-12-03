/**
 * File: components/admin/sponsors/sponsor-actions-dropdown.tsx
 * Description: Dropdown menu with quick actions for each sponsor row in the admin sponsors table.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import {
  Eye,
  EyeOff,
  MoreHorizontal,
  Pencil,
  Power,
  Trash2,
} from 'lucide-react'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { deleteSponsor, toggleSponsorStatus } from '@/lib/actions/sponsors'
import { ROUTES } from '@/lib/config/routes'
import type { Sponsor } from '@/prisma/generated/prisma/client'

interface SponsorActionsDropdownProps {
  sponsor: Sponsor
}

type SponsorAction = 'toggle' | 'delete'

export const SponsorActionsDropdown = ({
  sponsor,
}: SponsorActionsDropdownProps) => {
  const [isPending, startTransition] = useTransition()
  const [action, setAction] = useState<SponsorAction | null>(null)

  const run = () => {
    if (!action) return
    startTransition(async () => {
      const result =
        action === 'toggle'
          ? await toggleSponsorStatus({ id: sponsor.id })
          : await deleteSponsor({ id: sponsor.id })
      setAction(null)
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message ?? 'Une erreur est survenue.')
      }
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions pour ${sponsor.name}`}
            className="text-zinc-400 hover:text-zinc-200"
            onClick={e => e.stopPropagation()}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="border-white/10 bg-zinc-950"
          onClick={e => e.stopPropagation()}
        >
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_SPONSOR_DETAIL(sponsor.id)}>
              <Eye />
              Voir le sponsor
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.ADMIN_SPONSOR_EDIT(sponsor.id)}>
              <Pencil />
              Modifier
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-white/5" />
          <DropdownMenuItem onSelect={() => setAction('toggle')}>
            {sponsor.enabled ? <EyeOff /> : <Power />}
            {sponsor.enabled ? 'Désactiver' : 'Activer'}
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setAction('delete')}
          >
            <Trash2 />
            Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={action === 'toggle'}
        onOpenChange={open => !open && setAction(null)}
        title={
          sponsor.enabled
            ? `Désactiver ${sponsor.name} ?`
            : `Activer ${sponsor.name} ?`
        }
        description={
          sponsor.enabled
            ? "Le sponsor n'est plus affiché sur le site public. Vous pourrez le réactiver."
            : 'Le sponsor est affiché sur le site public.'
        }
        confirmLabel={sponsor.enabled ? 'Désactiver' : 'Activer'}
        onConfirm={run}
        isPending={isPending}
      />
      <ConfirmDialog
        open={action === 'delete'}
        onOpenChange={open => !open && setAction(null)}
        tone="danger"
        title={`Supprimer ${sponsor.name} ?`}
        description="Le sponsor est supprimé définitivement. Pour le retirer temporairement du site, désactivez-le plutôt."
        confirmLabel="Supprimer le sponsor"
        onConfirm={run}
        isPending={isPending}
      />
    </>
  )
}
