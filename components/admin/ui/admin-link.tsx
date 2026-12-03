/**
 * File: components/admin/ui/admin-link.tsx
 * Description: Admin navigation link without prefetching, so each admin page only checks the session when clicked.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

'use client'

import type { ComponentProps } from 'react'
import { PendingLink } from '@/components/ui/pending-link'

/**
 * Every request under /admin goes through `proxy.ts`, which calls the auth
 * session endpoint. Prefetching every visible link (sidebar, breadcrumbs, one
 * per table row) sent dozens of session checks per page and hit the auth rate
 * limit, logging admins out. Admin links therefore load on click only; the
 * pending spinner of `PendingLink` still gives immediate feedback.
 */
export const AdminLink = (props: ComponentProps<typeof PendingLink>) => (
  <PendingLink prefetch={false} {...props} />
)
