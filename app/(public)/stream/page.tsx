/**
 * File: app/(public)/stream/page.tsx
 * Description: Stream page.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TwitchPlayer } from '@/components/public/stream/twitch-player'
import { PageHeader } from '@/components/ui/page-header'
import { Skeleton } from '@/components/ui/skeleton'
import { getGlobalSettings } from '@/lib/services/settings'

export const metadata: Metadata = {
  title: 'Stream',
  description:
    'Retrouvez en direct toutes nos compétitions et événements spéciaux sur notre chaîne officielle.',
}

const StreamPlayer = async () => {
  const globalSettings = await getGlobalSettings()
  return <TwitchPlayer channel={globalSettings.twitchUsername ?? undefined} />
}

const StreamPage = () => {
  return (
    <div className="container mx-auto px-4 py-32 flex flex-col items-center">
      <PageHeader
        title="Live Stream"
        description="Retrouvez en direct toutes nos compétitions et événements spéciaux sur notre chaîne officielle."
        className="mb-12"
      />
      <div className="w-full max-w-5xl min-w-0 overflow-hidden">
        <Suspense
          fallback={<Skeleton className="aspect-video w-full rounded-2xl" />}
        >
          <StreamPlayer />
        </Suspense>
      </div>
    </div>
  )
}

export default StreamPage
