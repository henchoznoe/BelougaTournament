/**
 * File: tests/utils/tournament-status-copy.test.ts
 * Description: Unit tests for the tournament status change wording.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { describe, expect, it } from 'vitest'
import {
  STATUS_TARGETS,
  statusChangeConsequences,
} from '@/lib/utils/tournament-status-copy'
import { TournamentStatus } from '@/prisma/generated/prisma/enums'

const tournament = (registrations: number) => ({
  registrationOpen: new Date('2026-12-01T12:00:00Z'),
  registrationClose: new Date('2026-12-20T12:00:00Z'),
  _count: { registrations, teams: 0 },
})

describe('statusChangeConsequences', () => {
  it('tells when registrations open on publication', () => {
    const [, dates] = statusChangeConsequences(
      tournament(0),
      TournamentStatus.PUBLISHED,
    )
    expect(dates).toContain('Les inscriptions ouvrent le')
  })

  it('mentions existing registrants when going back to draft', () => {
    expect(
      statusChangeConsequences(tournament(3), TournamentStatus.DRAFT),
    ).toContain(
      'Ses 3 inscrits ne le voient plus, mais leurs inscriptions sont conservées.',
    )
    expect(
      statusChangeConsequences(tournament(0), TournamentStatus.DRAFT),
    ).toHaveLength(1)
  })

  it('says an archived tournament can no longer be edited', () => {
    expect(
      statusChangeConsequences(tournament(0), TournamentStatus.ARCHIVED).join(
        ' ',
      ),
    ).toContain('ne peut plus être modifié')
  })
})

describe('STATUS_TARGETS', () => {
  it('only lets an archived tournament go back to draft', () => {
    expect(STATUS_TARGETS[TournamentStatus.ARCHIVED]).toEqual([
      TournamentStatus.DRAFT,
    ])
  })
})
