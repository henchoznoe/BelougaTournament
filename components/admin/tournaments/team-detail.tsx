/**
 * File: components/admin/tournaments/team-detail.tsx
 * Description: Body of the admin team page: members with their registration and payment, and team facts.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { Crown, Info, Users } from 'lucide-react'
import Image from 'next/image'
import { MemberActions } from '@/components/admin/tournaments/team-actions'
import { AdminLink as Link } from '@/components/admin/ui/admin-link'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  PAYMENT_STATUS_META,
  REGISTRATION_STATUS_META,
} from '@/lib/config/constants/admin-labels'
import { ROUTES } from '@/lib/config/routes'
import type {
  TeamItem,
  TournamentDetail,
  TournamentRegistrationItem,
} from '@/lib/types/tournament'
import { formatDate, formatShortDate } from '@/lib/utils/formatting'
import { RegistrationType } from '@/prisma/generated/prisma/enums'

interface TeamDetailProps {
  tournament: TournamentDetail
  team: TeamItem
  /** Active registrations of this team's members. */
  registrations: TournamentRegistrationItem[]
}

export const TeamDetail = ({
  tournament,
  team,
  registrations,
}: TeamDetailProps) => {
  const isPaid = tournament.registrationType === RegistrationType.PAID
  const registrationByUser = new Map(
    registrations.map(registration => [registration.user.id, registration]),
  )
  const captainName = team.captain.displayName || team.captain.name

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_18rem]">
      <section
        aria-labelledby="team-members-title"
        className="glass min-w-0 rounded-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/5 px-5 py-4">
          <Users className="size-4 text-blue-400" aria-hidden="true" />
          <h2
            id="team-members-title"
            className="text-[15px] font-semibold text-white"
          >
            Membres
          </h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-xs font-medium text-zinc-400">
                  Membre
                </TableHead>
                <TableHead className="text-xs font-medium text-zinc-400">
                  Inscription
                </TableHead>
                {isPaid && (
                  <TableHead className="hidden text-xs font-medium text-zinc-400 sm:table-cell">
                    Paiement
                  </TableHead>
                )}
                <TableHead className="hidden text-xs font-medium text-zinc-400 md:table-cell">
                  Arrivée
                </TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.members.map(member => {
                const displayName = member.user.displayName || member.user.name
                const isCaptain = team.captain.id === member.user.id
                const registration = registrationByUser.get(member.user.id)

                return (
                  <TableRow key={member.id} className="border-white/5">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {member.user.image ? (
                          <Image
                            src={member.user.image}
                            alt=""
                            width={24}
                            height={24}
                            className="rounded-full"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex size-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-zinc-400"
                          >
                            {displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <Link
                          href={ROUTES.ADMIN_USER_DETAIL(member.user.id)}
                          className="font-medium text-zinc-200 transition-colors hover:text-blue-300"
                        >
                          {displayName}
                        </Link>
                        {isCaptain && (
                          <StatusBadge
                            meta={{ label: 'Capitaine', tone: 'brand' }}
                            icon={<Crown aria-hidden="true" />}
                          />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {registration ? (
                        <StatusBadge
                          meta={REGISTRATION_STATUS_META[registration.status]}
                        />
                      ) : (
                        <span className="text-sm text-zinc-500">—</span>
                      )}
                    </TableCell>
                    {isPaid && (
                      <TableCell className="hidden sm:table-cell">
                        {registration ? (
                          <StatusBadge
                            meta={
                              PAYMENT_STATUS_META[registration.paymentStatus]
                            }
                          />
                        ) : (
                          <span className="text-sm text-zinc-500">—</span>
                        )}
                      </TableCell>
                    )}
                    <TableCell className="hidden whitespace-nowrap text-sm tabular-nums text-zinc-400 md:table-cell">
                      {formatShortDate(member.joinedAt)}
                    </TableCell>
                    <TableCell>
                      <MemberActions
                        tournament={tournament}
                        team={team}
                        member={member}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </section>

      <aside
        aria-labelledby="team-info-title"
        className="glass rounded-2xl p-5"
      >
        <h2
          id="team-info-title"
          className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-white"
        >
          <Info className="size-4 text-blue-400" aria-hidden="true" />
          Informations
        </h2>
        {team.logoUrl && (
          <div className="relative mb-4 size-20 overflow-hidden rounded-xl border border-white/10">
            <Image
              src={team.logoUrl}
              alt={`Logo de ${team.name}`}
              fill
              className="object-cover"
            />
          </div>
        )}
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-zinc-500">Capitaine</dt>
            <dd className="text-right">
              <Link
                href={ROUTES.ADMIN_USER_DETAIL(team.captain.id)}
                className="text-zinc-200 hover:text-blue-300"
              >
                {captainName}
              </Link>
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-zinc-500">Places</dt>
            <dd className="tabular-nums text-zinc-200">
              {team.members.length} / {tournament.teamSize}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-zinc-500">Créée le</dt>
            <dd className="tabular-nums text-zinc-200">
              {formatDate(team.createdAt)}
            </dd>
          </div>
          {!team.logoUrl && tournament.teamLogoEnabled && (
            <div className="flex justify-between gap-2">
              <dt className="text-zinc-500">Logo</dt>
              <dd className="text-zinc-400">Pas encore importé</dd>
            </div>
          )}
        </dl>
      </aside>
    </div>
  )
}
