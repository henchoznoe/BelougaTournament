/**
 * File: lib/config/constants/admin-labels.ts
 * Description: Single source of truth for admin UI labels and status tones (the admin glossary).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import {
  FieldType,
  PaymentStatus,
  RefundPolicyType,
  RegistrationStatus,
  RegistrationType,
  Role,
  TournamentFormat,
  TournamentStatus,
} from '@/prisma/generated/prisma/enums'

/**
 * Semantic tone of a status. Each tone carries one meaning across the admin:
 * positive = done/active, attention = needs action or not final, danger = failure,
 * neutral = closed/inactive, info = money returned, donation = voluntary gifts,
 * brand = staff roles.
 */
export type StatusTone =
  | 'positive'
  | 'attention'
  | 'danger'
  | 'neutral'
  | 'info'
  | 'donation'
  | 'brand'

export interface StatusMeta {
  label: string
  tone: StatusTone
}

export const TOURNAMENT_STATUS_META: Record<TournamentStatus, StatusMeta> = {
  [TournamentStatus.DRAFT]: { label: 'Brouillon', tone: 'attention' },
  [TournamentStatus.PUBLISHED]: { label: 'Publié', tone: 'positive' },
  [TournamentStatus.ARCHIVED]: { label: 'Archivé', tone: 'neutral' },
}

export const REGISTRATION_STATUS_META: Record<RegistrationStatus, StatusMeta> =
  {
    [RegistrationStatus.PENDING]: {
      label: 'En attente de paiement',
      tone: 'attention',
    },
    [RegistrationStatus.CONFIRMED]: { label: 'Confirmée', tone: 'positive' },
    [RegistrationStatus.CANCELLED]: { label: 'Annulée', tone: 'neutral' },
    [RegistrationStatus.EXPIRED]: { label: 'Expirée', tone: 'neutral' },
  }

/** FORFEITED = the fee was paid, the registration was cancelled and the fee was kept. */
export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusMeta> = {
  [PaymentStatus.NOT_REQUIRED]: { label: 'Gratuit', tone: 'neutral' },
  [PaymentStatus.UNPAID]: { label: 'Non payé', tone: 'attention' },
  [PaymentStatus.PENDING]: { label: 'Paiement en cours', tone: 'attention' },
  [PaymentStatus.PAID]: { label: 'Payé', tone: 'positive' },
  [PaymentStatus.FAILED]: { label: 'Échoué', tone: 'danger' },
  [PaymentStatus.REFUNDED]: { label: 'Remboursé', tone: 'info' },
  [PaymentStatus.CANCELLED]: { label: 'Paiement annulé', tone: 'neutral' },
  [PaymentStatus.FORFEITED]: { label: 'Non remboursé', tone: 'neutral' },
}

export const ROLE_META: Record<Role, StatusMeta> = {
  [Role.USER]: { label: 'Utilisateur', tone: 'neutral' },
  [Role.ADMIN]: { label: 'Admin', tone: 'brand' },
  [Role.SUPER_ADMIN]: { label: 'Super admin', tone: 'brand' },
}

export const SPONSOR_STATUS_META = {
  active: { label: 'Actif', tone: 'positive' },
  inactive: { label: 'Inactif', tone: 'neutral' },
} as const satisfies Record<string, StatusMeta>

export const sponsorStatus = (enabled: boolean): StatusMeta =>
  enabled ? SPONSOR_STATUS_META.active : SPONSOR_STATUS_META.inactive

export const teamCompletion = (isFull: boolean): StatusMeta =>
  isFull
    ? { label: 'Complète', tone: 'positive' }
    : { label: 'Incomplète', tone: 'attention' }

export const TOURNAMENT_FORMAT_LABELS: Record<TournamentFormat, string> = {
  [TournamentFormat.SOLO]: 'Solo',
  [TournamentFormat.TEAM]: 'Équipe',
}

export const REGISTRATION_TYPE_LABELS: Record<RegistrationType, string> = {
  [RegistrationType.FREE]: 'Gratuit',
  [RegistrationType.PAID]: 'Payant',
}

export const REFUND_POLICY_LABELS: Record<RefundPolicyType, string> = {
  [RefundPolicyType.NONE]: 'Aucun remboursement',
  [RefundPolicyType.BEFORE_DEADLINE]: 'Remboursable avant le délai',
}

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  [FieldType.TEXT]: 'Texte',
  [FieldType.NUMBER]: 'Nombre',
}
