/**
 * File: components/admin/ui/admin-topbar.tsx
 * Description: Top navigation bar for the admin panel using server-provided session props.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { ArrowLeft, LogOut, Menu } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useLogout } from '@/components/admin/hooks/use-logout'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { ROUTES } from '@/lib/config/routes'
import type { AuthSession } from '@/lib/types/auth'
import { cn } from '@/lib/utils/cn'

interface AdminTopbarProps {
  onMobileMenuToggle: () => void
  sessionUser: AuthSession['user'] | null
}

export const AdminTopbar = ({
  onMobileMenuToggle,
  sessionUser,
}: AdminTopbarProps) => {
  const router = useRouter()
  const { handleLogout } = useLogout({
    onSuccess: () => router.push(ROUTES.HOME),
  })

  const resolvedDisplayName =
    sessionUser?.displayName || sessionUser?.name || ''

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 bg-zinc-950/80 px-4 backdrop-blur-xl md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="hidden text-[15px] font-semibold text-white sm:inline">
          Administration
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="text-zinc-400 md:hidden"
          onClick={onMobileMenuToggle}
        >
          <Menu className="size-5" />
          <span className="sr-only">Ouvrir le menu</span>
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="cursor-pointer text-zinc-400"
              onClick={() => router.push(ROUTES.HOME)}
              aria-label="Retour au site"
            >
              <ArrowLeft className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={8}>
            Retour au site
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="cursor-pointer text-zinc-400 hover:text-red-400"
              onClick={handleLogout}
              aria-label="Se déconnecter"
            >
              <LogOut className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={8}>
            Se déconnecter
          </TooltipContent>
        </Tooltip>

        {sessionUser && (
          <>
            <div className="h-6 w-px bg-white/10" />

            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={ROUTES.PROFILE}
                  aria-label={`Profil de ${resolvedDisplayName}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-1.5 transition-colors duration-200 hover:bg-white/5"
                >
                  <span
                    className={cn(
                      'hidden text-sm font-medium text-zinc-300 sm:block',
                    )}
                  >
                    {resolvedDisplayName}
                  </span>
                  {sessionUser.image ? (
                    <Image
                      src={sessionUser.image}
                      alt={resolvedDisplayName}
                      width={32}
                      height={32}
                      className="rounded-full ring-2 ring-white/10"
                    />
                  ) : (
                    <div className="flex size-8 items-center justify-center rounded-full bg-zinc-800 ring-2 ring-white/10">
                      <span className="text-xs font-medium text-zinc-300">
                        {resolvedDisplayName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={8}>
                Mon profil
              </TooltipContent>
            </Tooltip>
          </>
        )}
      </div>
    </header>
  )
}
