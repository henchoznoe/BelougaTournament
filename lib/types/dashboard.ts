/**
 * File: lib/types/dashboard.ts
 * Description: Types for the admin dashboard stats and data.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import type { Role, TournamentStatus } from '@/prisma/generated/prisma/enums'

export type DashboardStats = {
  tournaments: {
    total: number
    byStatus: Record<TournamentStatus, number>
  }
  users: {
    total: number
    players: number
    admins: number
    superAdmins: number
    banned: number
  }
  sponsors: {
    total: number
    enabled: number
    disabled: number
  }
}

export type RecentVisit = {
  id: string
  name: string
  displayName: string
  image: string | null
  role: Role
  lastSeenAt: Date
}

export type RecentRegistration = {
  id: string
  createdAt: Date
  user: {
    id: string
    name: string
    displayName: string
    image: string | null
  }
  tournament: {
    id: string
    title: string
    slug: string
  }
  team: {
    name: string
  } | null
}

export type PaymentStats = {
  totalRevenue: number
  totalRefunded: number
  totalStripeFees: number
  netRevenue: number
  transactionCount: number
  refundCount: number
  forfeitedCount: number
  totalForfeited: number
  totalDonations: number
  donationCount: number
  currency: string
  byTournament: {
    id: string
    title: string
    slug: string
    revenue: number
    refunded: number
    forfeited: number
    stripeFees: number
    donations: number
    paidCount: number
    refundedCount: number
    forfeitedCount: number
    donationCount: number
  }[]
}
