/**
 * File: lib/services/admin-payment-select.ts
 * Description: Prisma select for the payment history shown in the admin registration detail.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import 'server-only'

/** Matches `AdminPaymentItem`; newest payment first. */
export const ADMIN_PAYMENT_HISTORY_SELECT = {
  orderBy: { createdAt: 'desc' },
  select: {
    id: true,
    status: true,
    amount: true,
    currency: true,
    donationAmount: true,
    stripeFee: true,
    refundAmount: true,
    paidAt: true,
    refundedAt: true,
    createdAt: true,
    stripePaymentIntentId: true,
  },
} as const
