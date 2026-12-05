/**
 * File: lib/utils/stripe-checkout.ts
 * Description: Helpers for safely closing a Stripe Checkout session.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import 'server-only'
import { getStripe } from '@/lib/core/stripe'

/** A session can be released locally only after Stripe has stopped accepting payment. */
export const expireStripeCheckout = async (sessionId: string) => {
  const { sessions } = getStripe().checkout
  try {
    await sessions.expire(sessionId)
    return true
  } catch {
    // The session may already have expired or completed, even if the API returned an error.
    return (await sessions.retrieve(sessionId)).status === 'expired'
  }
}
