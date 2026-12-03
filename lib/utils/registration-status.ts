/**
 * File: lib/utils/registration-status.ts
 * Description: Groups registration statuses into the views admins filter by (active, cancelled, expired, all).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { RegistrationStatus } from '@/prisma/generated/prisma/enums'

const ACTIVE_STATUSES = new Set<RegistrationStatus>([
  RegistrationStatus.PENDING,
  RegistrationStatus.CONFIRMED,
])

/** A registration still taking part in the tournament (confirmed, or waiting for payment). */
export const isActiveRegistration = (status: RegistrationStatus): boolean =>
  ACTIVE_STATUSES.has(status)

export const REGISTRATION_VIEWS = [
  'active',
  'cancelled',
  'expired',
  'all',
] as const

export type RegistrationView = (typeof REGISTRATION_VIEWS)[number]

export const REGISTRATION_VIEW_LABELS: Record<RegistrationView, string> = {
  active: 'Actives',
  cancelled: 'Annulées',
  expired: 'Expirées',
  all: 'Toutes',
}

export const isRegistrationView = (value: string): value is RegistrationView =>
  (REGISTRATION_VIEWS as readonly string[]).includes(value)

/** Whether a registration belongs to the chosen view. */
export const matchesRegistrationView = (
  status: RegistrationStatus,
  view: RegistrationView,
): boolean => {
  switch (view) {
    case 'active':
      return isActiveRegistration(status)
    case 'cancelled':
      return status === RegistrationStatus.CANCELLED
    case 'expired':
      return status === RegistrationStatus.EXPIRED
    default:
      return true
  }
}
