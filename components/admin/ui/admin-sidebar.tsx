/**
 * File: components/admin/ui/admin-sidebar.tsx
 * Description: Responsive admin navigation with a bottom-aligned desktop collapse control.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { ADMIN_NAV } from '@/lib/config/admin-nav'
import { DEFAULT_ASSETS } from '@/lib/config/constants'
import { ROUTES } from '@/lib/config/routes'
import { cn } from '@/lib/utils/cn'

interface AdminSidebarProps {
  variant: 'desktop' | 'mobile'
  onNavigate?: () => void
  logoUrl: string | null
  collapsed?: boolean
  onToggle?: () => void
}

export const AdminSidebar = ({
  variant,
  onNavigate,
  logoUrl,
  collapsed = false,
  onToggle,
}: AdminSidebarProps) => {
  const pathname = usePathname()
  const isMobile = variant === 'mobile'

  const isLinkActive = (href: string): boolean =>
    href === ROUTES.ADMIN_DASHBOARD
      ? pathname === ROUTES.ADMIN_DASHBOARD
      : pathname.startsWith(href)

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-white/5 bg-zinc-950/80 backdrop-blur-xl',
        isMobile ? 'w-full' : collapsed ? 'w-16' : 'w-16 lg:w-60',
      )}
    >
      {/* Logo area */}
      <div className="flex h-16 items-center border-b border-white/5 px-4">
        <Link
          href={ROUTES.ADMIN_DASHBOARD}
          className="flex items-center gap-3"
          onClick={onNavigate}
        >
          <Image
            src={logoUrl ?? DEFAULT_ASSETS.LOGO}
            alt="Belouga"
            width={28}
            height={28}
            className="shrink-0"
          />
          {(isMobile || !collapsed) && (
            <span
              className={cn(
                'whitespace-nowrap font-paladins text-sm tracking-wider text-white',
                !isMobile && 'hidden lg:inline',
              )}
            >
              Admin
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Navigation admin"
        className="min-h-0 flex-1 overflow-y-auto px-2 py-4"
      >
        {ADMIN_NAV.map((group, groupIndex) => (
          <div
            key={group.label ?? 'home'}
            className={cn('space-y-1', groupIndex > 0 && 'pt-4')}
          >
            {group.label &&
              (isMobile || !collapsed ? (
                <p
                  className={cn(
                    'px-3 pb-1 text-xs font-medium text-zinc-500',
                    !isMobile && 'hidden lg:block',
                  )}
                >
                  {group.label}
                </p>
              ) : null)}
            {group.label && !isMobile && (
              <div
                aria-hidden="true"
                className={cn(
                  'mx-3 mb-2 border-t border-white/5',
                  !collapsed && 'lg:hidden',
                )}
              />
            )}
            {group.items.map(menu => {
              const isActive = isLinkActive(menu.href)
              const linkContent = (
                <Link
                  href={menu.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60',
                    isActive
                      ? 'border border-brand/25 bg-brand/10 text-white'
                      : 'border border-transparent text-zinc-400 hover:bg-white/5 hover:text-white',
                    !isMobile &&
                      (collapsed
                        ? 'justify-center px-0'
                        : 'justify-center px-0 lg:justify-start lg:px-3'),
                  )}
                >
                  <menu.icon
                    className={cn(
                      'size-5 shrink-0 transition-colors duration-200',
                      isActive
                        ? 'text-blue-400'
                        : 'text-zinc-500 group-hover:text-blue-300',
                    )}
                  />
                  <span
                    className={cn(
                      !isMobile &&
                        (collapsed ? 'sr-only' : 'sr-only lg:not-sr-only'),
                    )}
                  >
                    {menu.label}
                  </span>
                </Link>
              )

              // Wrap with tooltip on desktop
              if (!isMobile) {
                return (
                  <Tooltip key={menu.href}>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent side="right" sideOffset={8}>
                      {menu.label}
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return <div key={menu.href}>{linkContent}</div>
            })}
          </div>
        ))}
      </nav>
      {!isMobile && (
        <div className="hidden shrink-0 border-t border-white/5 p-2 lg:block">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggle}
            aria-label={collapsed ? 'Développer le menu' : 'Réduire le menu'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-5" />
            ) : (
              <PanelLeftClose className="size-5" />
            )}
          </Button>
        </div>
      )}
    </aside>
  )
}
