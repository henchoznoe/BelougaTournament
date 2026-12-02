/**
 * File: lib/services/sponsors.ts
 * Description: Services for fetching sponsors (public filtered and admin unfiltered).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import 'server-only'
import { connection } from 'next/server'
import { cache } from 'react'
import { logger } from '@/lib/core/logger'
import prisma from '@/lib/core/prisma'
import type { Sponsor } from '@/prisma/generated/prisma/client'

/** Fetches only enabled sponsors (for the public landing page). */
export const getSponsors = cache(async (): Promise<Sponsor[]> => {
  await connection()

  try {
    return await prisma.sponsor.findMany({
      where: { enabled: true },
      orderBy: { supportedSince: 'asc' },
    })
  } catch (error) {
    logger.error({ error }, 'Error fetching sponsors')
    throw error
  }
})

/** Fetches all sponsors regardless of enabled status (for admin pages). */
export const getAllSponsors = cache(async (): Promise<Sponsor[]> => {
  await connection()

  try {
    return await prisma.sponsor.findMany({
      orderBy: { supportedSince: 'desc' },
    })
  } catch (error) {
    logger.error({ error }, 'Error fetching all sponsors')
    throw error
  }
})

/** Fetches a single sponsor by ID (for admin edit page). */
export const getSponsorById = cache(
  async (id: string): Promise<Sponsor | null> => {
    await connection()

    try {
      return await prisma.sponsor.findUnique({ where: { id } })
    } catch (error) {
      logger.error({ error }, 'Error fetching sponsor by ID')
      throw error
    }
  },
)
