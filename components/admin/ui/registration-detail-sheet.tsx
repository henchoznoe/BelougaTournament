/**
 * File: components/admin/ui/registration-detail-sheet.tsx
 * Description: Side panel with everything about one registration: statuses, custom fields and payment history.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import { Check, Copy } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { StatusBadge } from '@/components/admin/ui/status-badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  PAYMENT_STATUS_META,
  REGISTRATION_STATUS_META,
} from '@/lib/config/constants/admin-labels'
import type { AdminPaymentItem } from '@/lib/types/tournament-shared'
import { formatCentimes, formatDateTime } from '@/lib/utils/formatting'
import type {
  PaymentStatus,
  RegistrationStatus,
} from '@/prisma/generated/prisma/enums'

interface RegistrationDetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** e.g. the player's name (tournament page) or the tournament title (user page). */
  title: string
  description: string
  status: RegistrationStatus
  paymentStatus: PaymentStatus
  createdAt: Date
  fields?: { label: string; value: string }[]
  payments: AdminPaymentItem[]
  /** Links shown at the bottom (player, team, tournament). */
  links?: ReactNode
}

const CopyableId = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false)

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className="inline-flex max-w-full items-center gap-1.5 rounded-md px-1 font-mono text-xs text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
      aria-label={`Copier ${value}`}
    >
      <span className="truncate">{value}</span>
      {copied ? (
        <Check className="size-3 shrink-0 text-emerald-400" />
      ) : (
        <Copy className="size-3 shrink-0" />
      )}
    </button>
  )
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-4 text-sm">
    <dt className="shrink-0 text-zinc-500">{label}</dt>
    <dd className="min-w-0 text-right tabular-nums text-zinc-200">
      {children}
    </dd>
  </div>
)

export const RegistrationDetailSheet = ({
  open,
  onOpenChange,
  title,
  description,
  status,
  paymentStatus,
  createdAt,
  fields = [],
  payments,
  links,
}: RegistrationDetailSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className="w-full overflow-y-auto border-white/10 bg-zinc-950 sm:max-w-md">
      <div className="space-y-1.5 p-4 pr-14">
        <SheetTitle className="text-lg text-white">{title}</SheetTitle>
        <SheetDescription>{description}</SheetDescription>
      </div>

      <div className="space-y-6 px-4 pb-6">
        <section
          aria-labelledby="registration-status-title"
          className="space-y-3"
        >
          <h3
            id="registration-status-title"
            className="text-[15px] font-semibold text-white"
          >
            Inscription
          </h3>
          <dl className="space-y-2.5">
            <Row label="Statut">
              <StatusBadge meta={REGISTRATION_STATUS_META[status]} />
            </Row>
            <Row label="Paiement">
              <StatusBadge meta={PAYMENT_STATUS_META[paymentStatus]} />
            </Row>
            <Row label="Inscrit le">{formatDateTime(createdAt)}</Row>
          </dl>
        </section>

        {fields.length > 0 && (
          <section
            aria-labelledby="registration-fields-title"
            className="space-y-3"
          >
            <h3
              id="registration-fields-title"
              className="text-[15px] font-semibold text-white"
            >
              Champs du formulaire
            </h3>
            <dl className="space-y-2.5">
              {fields.map(field => (
                <Row key={field.label} label={field.label}>
                  {field.value || '—'}
                </Row>
              ))}
            </dl>
          </section>
        )}

        <section
          aria-labelledby="registration-payments-title"
          className="space-y-3"
        >
          <h3
            id="registration-payments-title"
            className="text-[15px] font-semibold text-white"
          >
            Paiements
          </h3>
          {payments.length === 0 ? (
            <p className="text-sm text-zinc-400">
              Aucun paiement pour cette inscription.
            </p>
          ) : (
            <ol className="space-y-3">
              {payments.map(payment => (
                <li
                  key={payment.id}
                  className="glass space-y-2.5 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold tabular-nums text-white">
                      {formatCentimes(payment.amount, payment.currency)}
                    </span>
                    <StatusBadge meta={PAYMENT_STATUS_META[payment.status]} />
                  </div>
                  <dl className="space-y-2">
                    {payment.donationAmount != null &&
                      payment.donationAmount > 0 && (
                        <Row label="Dont don">
                          {formatCentimes(
                            payment.donationAmount,
                            payment.currency,
                          )}
                        </Row>
                      )}
                    {payment.stripeFee != null && (
                      <Row label="Frais Stripe">
                        {formatCentimes(payment.stripeFee, payment.currency)}
                      </Row>
                    )}
                    <Row label="Créé le">
                      {formatDateTime(payment.createdAt)}
                    </Row>
                    {payment.paidAt && (
                      <Row label="Payé le">
                        {formatDateTime(payment.paidAt)}
                      </Row>
                    )}
                    {payment.refundAmount != null && (
                      <Row label="Montant remboursé">
                        {formatCentimes(payment.refundAmount, payment.currency)}
                      </Row>
                    )}
                    {payment.refundedAt && (
                      <Row label="Remboursé le">
                        {formatDateTime(payment.refundedAt)}
                      </Row>
                    )}
                    {payment.stripePaymentIntentId && (
                      <Row label="Référence Stripe">
                        <CopyableId value={payment.stripePaymentIntentId} />
                      </Row>
                    )}
                  </dl>
                </li>
              ))}
            </ol>
          )}
        </section>

        {links && (
          <div className="flex flex-wrap gap-2 border-t border-white/5 pt-4">
            {links}
          </div>
        )}

        <Button
          variant="outline"
          className="w-full"
          onClick={() => onOpenChange(false)}
        >
          Fermer
        </Button>
      </div>
    </SheetContent>
  </Sheet>
)
