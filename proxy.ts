/**
 * File: proxy.ts
 * Description: Next.js proxy to protect admin routes at the edge.
 *   Verifies session and user role before any component or page is rendered.
 *   Redirects unauthenticated or unauthorized users immediately.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { type NextRequest, NextResponse } from 'next/server'
import { ADMIN_ROUTE_ROLES } from '@/lib/config/routes'
import type { AuthSession } from '@/lib/types/auth'
import {
  CLIENT_IP_HEADER,
  CLIENT_IP_SIGNATURE_HEADER,
  readClientIp,
  signClientIp,
} from '@/lib/utils/forwarded-client-ip'
import { isRoleValue, satisfiesRole } from '@/lib/utils/role'
import { Role } from '@/prisma/generated/prisma/enums'

/**
 * Sorted route prefixes (longest first) so that the most specific prefix
 * matches before a shorter one (e.g. /admin/tournaments before /admin).
 */
const SORTED_ROUTE_ENTRIES = Object.entries(ADMIN_ROUTE_ROLES).sort(
  (a, b) => b[0].length - a[0].length,
)

/**
 * Pinned base URL for the BetterAuth session endpoint.
 *
 * Middleware runs on the Edge runtime so we can't import the Prisma-backed
 * `auth.api.getSession` here. Instead we call the app's own session endpoint,
 * but we MUST pin the base URL to a trusted value — deriving the host from
 * `request.url` lets an attacker spoof the `Host` header and redirect the
 * session fetch to an attacker-controlled origin that forges a session JSON
 * and returns it to us. We pin to `BETTER_AUTH_URL` (the canonical BetterAuth
 * base), falling back to `NEXT_PUBLIC_APP_URL`.
 *
 * Note: `process.env` is accessed directly here because `lib/core/env.ts` relies
 * on the Prisma-backed Node.js runtime and cannot be imported on the Edge.
 * This is the only justified exception to the "never access process.env directly" rule.
 */
const TRUSTED_BASE_URL =
  process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL

/** Signs the forwarded visitor IP (see `lib/utils/forwarded-client-ip.ts`). */
const AUTH_SECRET = process.env.BETTER_AUTH_SECRET

/**
 * Headers for the session lookup: the cookie, plus the visitor IP signed with
 * the auth secret so Better Auth rate limits each visitor separately instead of
 * putting every admin navigation in the server's own bucket.
 */
const sessionRequestHeaders = async (
  request: NextRequest,
): Promise<Record<string, string>> => {
  const headers: Record<string, string> = {
    cookie: request.headers.get('cookie') ?? '',
  }
  const ip = readClientIp(request.headers)
  if (ip && AUTH_SECRET) {
    headers[CLIENT_IP_HEADER] = ip
    headers[CLIENT_IP_SIGNATURE_HEADER] = await signClientIp(ip, AUTH_SECRET)
  }
  return headers
}

/** Fetch the active session from the trusted BetterAuth session endpoint. */
const fetchSession = async (
  request: NextRequest,
): Promise<AuthSession | null> => {
  if (!TRUSTED_BASE_URL) return null
  try {
    const response = await fetch(
      new URL('/api/auth/get-session', TRUSTED_BASE_URL),
      { headers: await sessionRequestHeaders(request) },
    )
    if (!response.ok) return null
    return (await response.json()) as AuthSession
  } catch {
    return null
  }
}

/** Resolve the minimum role required for the given pathname. */
const getRequiredRole = (pathname: string): Role => {
  const match = SORTED_ROUTE_ENTRIES.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : Role.ADMIN
}

export const proxy = async (request: NextRequest) => {
  const session = await fetchSession(request)

  if (!session?.user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const requiredRole = getRequiredRole(request.nextUrl.pathname)
  // Guard against a malformed/tampered session JSON returning an unknown role string.
  if (
    !isRoleValue(session.user.role) ||
    !satisfiesRole(session.user.role, requiredRole)
  ) {
    return NextResponse.redirect(new URL('/unauthorized', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
