/**
 * File: lib/types/tournament-shared.ts
 * Description: Shared building blocks reused across tournament admin and public types.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import type { PaymentStatus } from '@/prisma/generated/prisma/enums'

/** Minimal user info reused across registration, team member, and captain types. */
export type UserSummary = {
  id: string
  name: string
  displayName: string
  image: string | null
}

/** One payment attempt of a registration, as shown in the admin registration detail. */
export type AdminPaymentItem = {
  id: string
  status: PaymentStatus
  amount: number
  currency: string
  donationAmount: number | null
  stripeFee: number | null
  refundAmount: number | null
  paidAt: Date | null
  refundedAt: Date | null
  createdAt: Date
  stripePaymentIntentId: string | null
}
