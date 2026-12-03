/**
 * File: components/admin/dashboard/dashboard-recent.tsx
 * Description: Dashboard panels showing recent logins and recent registrations.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { Clock, Trophy } from 'lucide-react'
import Image from 'next/image'
import { PendingLink as Link } from '@/components/ui/pending-link'
import { RoleBadge } from '@/components/ui/role-badge'
import { ROUTES } from '@/lib/config/routes'
import type { RecentRegistration, RecentVisit } from '@/lib/types/dashboard'
import { formatDateTime } from '@/lib/utils/formatting'

interface RecentVisitsProps {
  visits: RecentVisit[]
}

interface RecentRegistrationsProps {
  registrations: RecentRegistration[]
}

export const DashboardRecentVisits = ({ visits }: RecentVisitsProps) => {
  return (
    <div className="flex flex-col rounded-2xl border border-white/5 bg-white/2 p-6 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-2">
        <Clock className="size-4 text-emerald-400" />
        <h2 className="text-sm font-semibold text-white">Accès récents</h2>
      </div>

      {visits.length === 0 ? (
        <p className="py-4 text-center text-sm text-zinc-400">
          Aucun accès récent.
        </p>
      ) : (
        <div className="max-h-105 space-y-2 overflow-y-auto pr-1">
          {visits.map(user => (
            <Link
              key={user.id}
              href={ROUTES.ADMIN_USER_DETAIL(user.id)}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/2 px-4 py-3 transition-colors hover:border-white/10 hover:bg-white/5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    width={28}
                    height={28}
                    className="size-7 shrink-0 rounded-full"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-400"
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {user.displayName}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="truncate text-xs text-zinc-400">
                      {user.name}
                    </span>
                    <RoleBadge role={user.role} />
                  </div>
                </div>
              </div>
              <span className="ml-4 shrink-0 text-xs text-zinc-400">
                {formatDateTime(user.lastSeenAt)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export const DashboardRecentRegistrations = ({
  registrations,
}: RecentRegistrationsProps) => {
  return (
    <div className="flex flex-col rounded-2xl border border-white/5 bg-white/2 p-6 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-2">
        <Trophy className="size-4 text-sky-400" />
        <h2 className="text-sm font-semibold text-white">
          Inscriptions récentes
        </h2>
      </div>

      {registrations.length === 0 ? (
        <p className="py-4 text-center text-sm text-zinc-400">
          Aucune inscription récente.
        </p>
      ) : (
        <div className="max-h-105 space-y-2 overflow-y-auto pr-1">
          {registrations.map(reg => (
            <div
              key={reg.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/2 px-4 py-3"
            >
              <div className="min-w-0">
                <Link
                  href={ROUTES.ADMIN_USER_DETAIL(reg.user.id)}
                  className="block truncate text-sm font-medium text-white hover:text-blue-300"
                >
                  {reg.user.displayName || reg.user.name}
                </Link>
                <Link
                  href={ROUTES.ADMIN_TOURNAMENT_TAB(
                    reg.tournament.slug,
                    'registrations',
                  )}
                  className="mt-0.5 block truncate text-xs text-zinc-400 hover:text-blue-300"
                >
                  {reg.tournament.title}
                </Link>
              </div>
              <span className="ml-4 shrink-0 text-xs tabular-nums text-zinc-400">
                {formatDateTime(reg.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
