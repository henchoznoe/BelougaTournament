/**
 * File: tests/utils/registration-status.test.ts
 * Description: Unit tests for the admin registration views (active, cancelled, expired, all).
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { describe, expect, it } from 'vitest'
import {
  isActiveRegistration,
  isRegistrationView,
  matchesRegistrationView,
} from '@/lib/utils/registration-status'
import { RegistrationStatus } from '@/prisma/generated/prisma/enums'

describe('isActiveRegistration', () => {
  it('treats confirmed and pending registrations as active', () => {
    expect(isActiveRegistration(RegistrationStatus.CONFIRMED)).toBe(true)
    expect(isActiveRegistration(RegistrationStatus.PENDING)).toBe(true)
  })

  it('treats cancelled and expired registrations as inactive', () => {
    expect(isActiveRegistration(RegistrationStatus.CANCELLED)).toBe(false)
    expect(isActiveRegistration(RegistrationStatus.EXPIRED)).toBe(false)
  })
})

describe('matchesRegistrationView', () => {
  it.each([
    ['active', RegistrationStatus.CONFIRMED, true],
    ['active', RegistrationStatus.CANCELLED, false],
    ['cancelled', RegistrationStatus.CANCELLED, true],
    ['cancelled', RegistrationStatus.EXPIRED, false],
    ['expired', RegistrationStatus.EXPIRED, true],
    ['expired', RegistrationStatus.PENDING, false],
    ['all', RegistrationStatus.CANCELLED, true],
  ] as const)('%s view with %s → %s', (view, status, expected) => {
    expect(matchesRegistrationView(status, view)).toBe(expected)
  })
})

describe('isRegistrationView', () => {
  it('accepts known views only', () => {
    expect(isRegistrationView('cancelled')).toBe(true)
    expect(isRegistrationView('PENDING')).toBe(false)
  })
})
