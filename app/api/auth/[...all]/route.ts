/**
 * File: app/api/auth/[...all]/route.ts
 * Description: API route for authentication.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { toNextJsHandler } from 'better-auth/next-js'
import auth from '@/lib/core/auth'
import { env } from '@/lib/core/env'
import { applyForwardedClientIp } from '@/lib/utils/forwarded-client-ip'

const handlers = toNextJsHandler(auth)

/** Session lookups from the admin proxy carry the signed visitor IP (rate limiting per visitor). */
export const GET = async (request: Request) =>
  handlers.GET(await applyForwardedClientIp(request, env.BETTER_AUTH_SECRET))

export const POST = handlers.POST
