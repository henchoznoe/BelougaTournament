/**
 * File: tests/actions/safe-action.test.ts
 * Description: Unit tests for the authenticatedAction and publicAction wrappers.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { Prisma } from '@/prisma/generated/prisma/client'
import { Role } from '@/prisma/generated/prisma/enums'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('server-only', () => ({}))

const mockGetSession = vi.fn()
vi.mock('@/lib/core/auth', () => ({
  default: {
    api: { getSession: (...args: unknown[]) => mockGetSession(...args) },
  },
}))

const mockRefresh = vi.fn()
vi.mock('next/cache', () => ({
  refresh: (...args: unknown[]) => mockRefresh(...args),
}))

vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}))

const mockLoggerError = vi.fn()
vi.mock('@/lib/core/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: (...args: unknown[]) => mockLoggerError(...args),
  },
}))

const mockCaptureServerException = vi.fn()
vi.mock('@/lib/core/posthog', () => ({
  captureServerException: (...args: unknown[]) =>
    mockCaptureServerException(...args),
}))

// ---------------------------------------------------------------------------
// Module under test
// ---------------------------------------------------------------------------

const { authenticatedAction, publicAction } = await import(
  '@/lib/actions/safe-action'
)

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const schema = z.object({ name: z.string().min(1) })

const makeSession = (role: Role = Role.ADMIN, id = 'user-1') => ({
  user: { id, role, email: 'test@example.com', name: 'Test' },
  session: {
    id: 'session-1',
    userId: id,
    token: 'tok',
    expiresAt: '2027-01-01',
  },
})

// ---------------------------------------------------------------------------
// Post-mutation refresh
// ---------------------------------------------------------------------------

describe('authenticatedAction — post-mutation refresh', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRefresh.mockReset()
    mockGetSession.mockResolvedValue(makeSession(Role.USER))
  })

  it('refreshes the caller route once after a successful handler', async () => {
    const handler = vi.fn().mockResolvedValue({ success: true, message: 'ok' })
    const action = authenticatedAction({ schema, handler })

    expect(await action({ name: 'test' })).toEqual({
      success: true,
      message: 'ok',
    })
    expect(mockRefresh).toHaveBeenCalledOnce()
    expect(handler).toHaveBeenCalledBefore(mockRefresh)
  })

  it('does not refresh when the handler reports a business failure', async () => {
    const action = authenticatedAction({
      schema,
      handler: async () => ({ success: false, message: 'Tournoi complet.' }),
    })

    await action({ name: 'test' })
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('does not refresh when authentication, role or validation fails', async () => {
    const handler = vi.fn().mockResolvedValue({ success: true, message: '' })

    mockGetSession.mockResolvedValueOnce(null)
    await authenticatedAction({ schema, handler })({ name: 'test' })
    await authenticatedAction({ schema, role: Role.ADMIN, handler })({
      name: 'test',
    })
    await authenticatedAction({ schema, handler })({ name: '' })

    expect(handler).not.toHaveBeenCalled()
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('does not refresh when the handler throws', async () => {
    const action = authenticatedAction({
      schema,
      handler: async () => {
        throw new Error('boom')
      },
    })

    await action({ name: 'test' })
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('skips the refresh when the action opts out', async () => {
    const action = authenticatedAction({
      schema,
      refreshOnSuccess: false,
      handler: async () => ({ success: true, message: '' }),
    })

    await action({ name: 'test' })
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('keeps a committed mutation successful when the refresh throws', async () => {
    mockRefresh.mockImplementation(() => {
      throw new Error('refresh failed')
    })
    const action = authenticatedAction({
      schema,
      handler: async () => ({ success: true, message: 'saved' }),
    })

    expect(await action({ name: 'test' })).toEqual({
      success: true,
      message: 'saved',
    })
    expect(mockLoggerError).toHaveBeenCalledWith(
      { error: expect.any(Error) },
      'Client router refresh failed after mutation',
    )
  })
})

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

describe('authenticatedAction — authentication', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns Unauthorized when session is null', async () => {
    mockGetSession.mockResolvedValue(null)

    const action = authenticatedAction({
      schema,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: "Vous n'avez pas les droits pour cette action.",
    })
  })

  it('returns Unauthorized when session has no user', async () => {
    mockGetSession.mockResolvedValue({ user: null, session: {} })

    const action = authenticatedAction({
      schema,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: "Vous n'avez pas les droits pour cette action.",
    })
  })

  it('calls the handler when session is valid and no role is required', async () => {
    mockGetSession.mockResolvedValue(makeSession(Role.USER))

    const handler = vi
      .fn()
      .mockResolvedValue({ success: true, message: 'done' })
    const action = authenticatedAction({ schema, handler })

    const result = await action({ name: 'test' })

    expect(result).toEqual({ success: true, message: 'done' })
    expect(handler).toHaveBeenCalledOnce()
  })
})

// ---------------------------------------------------------------------------
// Role checking
// ---------------------------------------------------------------------------

describe('authenticatedAction — role checking', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns Unauthorized when user role does not match single required role', async () => {
    mockGetSession.mockResolvedValue(makeSession(Role.USER))

    const action = authenticatedAction({
      schema,
      role: Role.ADMIN,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    expect(await action({ name: 'test' })).toEqual({
      success: false,
      message: "Vous n'avez pas les droits pour cette action.",
    })
  })

  it('allows access when user role matches single required role', async () => {
    mockGetSession.mockResolvedValue(makeSession(Role.ADMIN))

    const handler = vi.fn().mockResolvedValue({ success: true, message: 'ok' })
    const action = authenticatedAction({
      schema,
      role: Role.ADMIN,
      handler,
    })

    await action({ name: 'test' })

    expect(handler).toHaveBeenCalledOnce()
  })

  it('allows access when user role is one of the allowed roles', async () => {
    mockGetSession.mockResolvedValue(makeSession(Role.ADMIN))

    const handler = vi.fn().mockResolvedValue({ success: true, message: 'ok' })
    const action = authenticatedAction({
      schema,
      role: [Role.ADMIN, Role.USER],
      handler,
    })

    await action({ name: 'test' })

    expect(handler).toHaveBeenCalledOnce()
  })

  it('returns Unauthorized when the session role is malformed even if a role is required', async () => {
    mockGetSession.mockResolvedValue({
      user: {
        id: 'user-1',
        role: null,
        email: 'test@example.com',
        name: 'Test',
      },
      session: {
        id: 'session-1',
        userId: 'user-1',
        token: 'tok',
        expiresAt: '2027-01-01',
      },
    })

    const action = authenticatedAction({
      schema,
      role: Role.ADMIN,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    expect(await action({ name: 'test' })).toEqual({
      success: false,
      message: "Vous n'avez pas les droits pour cette action.",
    })
  })
})

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

describe('authenticatedAction — input validation', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns a validation error when input fails schema', async () => {
    mockGetSession.mockResolvedValue(makeSession())

    const action = authenticatedAction({
      schema,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    const result = await action({ name: '' })

    expect(result.success).toBe(false)
    expect(result.message).toBe(
      'Certaines données sont invalides. Vérifiez le formulaire.',
    )
    expect(result.errors).toBeDefined()
  })

  it('passes validated data to the handler', async () => {
    mockGetSession.mockResolvedValue(makeSession())

    const handler = vi.fn().mockResolvedValue({ success: true, message: 'ok' })
    const action = authenticatedAction({ schema, handler })

    await action({ name: 'Alice' })

    expect(handler).toHaveBeenCalledWith(
      { name: 'Alice' },
      expect.objectContaining({
        user: expect.objectContaining({ role: Role.ADMIN }),
      }),
    )
  })
})

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------

describe('authenticatedAction — error handling', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns a Prisma error response for PrismaClientKnownRequestError', async () => {
    mockGetSession.mockResolvedValue(makeSession())

    const prismaError = new Prisma.PrismaClientKnownRequestError(
      'unique constraint',
      {
        code: 'P2002',
        clientVersion: '7.0.0',
      },
    )

    const action = authenticatedAction({
      schema,
      handler: async () => {
        throw prismaError
      },
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: 'Cette valeur existe déjà.',
    })
    // Expected Prisma errors are handled, not reported to PostHog.
    expect(mockCaptureServerException).not.toHaveBeenCalled()
  })

  it('returns Internal server error for unexpected errors', async () => {
    mockGetSession.mockResolvedValue(makeSession())

    const action = authenticatedAction({
      schema,
      handler: async () => {
        throw new Error('Unexpected failure')
      },
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: 'Une erreur interne est survenue. Réessayez.',
    })
    // Unexpected errors are reported to PostHog, attributed to the user.
    expect(mockCaptureServerException).toHaveBeenCalledWith(
      expect.any(Error),
      'user-1',
      expect.objectContaining({ source: 'authenticatedAction' }),
    )
  })

  it('returns Unauthorized when getSession itself throws', async () => {
    mockGetSession.mockRejectedValue(new Error('Auth service down'))

    const action = authenticatedAction({
      schema,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: 'Une erreur interne est survenue. Réessayez.',
    })
  })
})

// ---------------------------------------------------------------------------
// publicAction — input validation
// ---------------------------------------------------------------------------

describe('publicAction — input validation', () => {
  it('returns a validation error when input fails schema', async () => {
    const action = publicAction({
      schema,
      handler: async () => ({ success: true, message: 'ok' }),
    })

    const result = await action({ name: '' })

    expect(result.success).toBe(false)
    expect(result.message).toBe(
      'Certaines données sont invalides. Vérifiez le formulaire.',
    )
    expect(result.errors).toBeDefined()
  })

  it('passes validated data to the handler', async () => {
    const handler = vi.fn().mockResolvedValue({ success: true, message: 'ok' })
    const action = publicAction({ schema, handler })

    await action({ name: 'Alice' })

    expect(handler).toHaveBeenCalledWith({ name: 'Alice' })
  })
})

// ---------------------------------------------------------------------------
// publicAction — error handling
// ---------------------------------------------------------------------------

describe('publicAction — error handling', () => {
  it('returns a Prisma error response for PrismaClientKnownRequestError', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError(
      'unique constraint',
      {
        code: 'P2002',
        clientVersion: '7.0.0',
      },
    )

    const action = publicAction({
      schema,
      handler: async () => {
        throw prismaError
      },
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: 'Cette valeur existe déjà.',
    })
  })

  it('returns Internal server error for unexpected errors', async () => {
    const action = publicAction({
      schema,
      handler: async () => {
        throw new Error('Unexpected failure')
      },
    })

    const result = await action({ name: 'test' })

    expect(result).toEqual({
      success: false,
      message: 'Une erreur interne est survenue. Réessayez.',
    })
  })

  it('does not require authentication', async () => {
    mockGetSession.mockResolvedValue(null)

    const handler = vi
      .fn()
      .mockResolvedValue({ success: true, message: 'public ok' })
    const action = publicAction({ schema, handler })

    const result = await action({ name: 'test' })

    expect(result).toEqual({ success: true, message: 'public ok' })
    expect(handler).toHaveBeenCalledOnce()
  })
})
