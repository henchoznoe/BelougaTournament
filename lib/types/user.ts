/**
 * File: lib/types/user.ts
 * Description: Types for admin user management (table list and detail page).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import type { AdminPaymentItem } from '@/lib/types/tournament-shared'
import type {
  PaymentStatus,
  RegistrationStatus,
  Role,
  TournamentFormat,
} from '@/prisma/generated/prisma/enums'

/** A user as displayed in the admin users table (lightweight). */
export type UserRow = {
  id: string
  name: string
  displayName: string
  email: string
  image: string | null
  discordId: string | null
  role: Role
  createdAt: Date
  lastLoginAt: Date | null
  bannedAt: Date | null
  bannedUntil: Date | null
  banReason: string | null
  isPublic: boolean
}

/** A registration entry nested inside a UserDetail. */
type UserRegistrationRow = {
  id: string
  createdAt: Date
  status: RegistrationStatus
  paymentStatus: PaymentStatus
  entryFeeAmountSnapshot: number | null
  entryFeeCurrencySnapshot: string | null
  tournament: {
    title: string
    slug: string
    format: TournamentFormat
  }
  team: { id: string; name: string } | null
  payments: AdminPaymentItem[]
}

/** Full user data for the admin user detail page. */
export type UserDetail = {
  id: string
  name: string
  displayName: string
  email: string
  image: string | null
  discordId: string | null
  role: Role
  createdAt: Date
  lastSeenAt: Date | null
  bannedAt: Date | null
  bannedUntil: Date | null
  banReason: string | null
  isPublic: boolean
  registrations: UserRegistrationRow[]
}

/** User profile data displayed on the public profile page. */
export type UserProfile = {
  name: string
  displayName: string
  email: string
  image: string | null
  role: Role
  createdAt: Date
  lastLoginAt: Date | null
  bannedAt: Date | null
  bannedUntil: Date | null
  banReason: string | null
  isPublic: boolean
}
