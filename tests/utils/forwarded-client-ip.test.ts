/**
 * File: tests/utils/forwarded-client-ip.test.ts
 * Description: Unit tests for the signed visitor IP passed from the admin proxy to the auth route.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { describe, expect, it } from 'vitest'
import {
  applyForwardedClientIp,
  CLIENT_IP_HEADER,
  CLIENT_IP_SIGNATURE_HEADER,
  readClientIp,
  signClientIp,
  verifyClientIp,
} from '@/lib/utils/forwarded-client-ip'

const SECRET = 'test-secret-with-at-least-thirty-two-chars'
const URL_GET_SESSION = 'http://localhost:3000/api/auth/get-session'

describe('readClientIp', () => {
  it('takes the first x-forwarded-for hop', () => {
    expect(
      readClientIp(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })),
    ).toBe('203.0.113.7')
  })

  it('falls back to x-real-ip and supports IPv6', () => {
    expect(readClientIp(new Headers({ 'x-real-ip': '2001:db8::1' }))).toBe(
      '2001:db8::1',
    )
  })

  it('rejects values that are not IP addresses', () => {
    expect(
      readClientIp(new Headers({ 'x-forwarded-for': 'evil<script>' })),
    ).toBeNull()
    expect(readClientIp(new Headers())).toBeNull()
  })
})

describe('signClientIp / verifyClientIp', () => {
  it('accepts its own signature for the same IP', async () => {
    const signature = await signClientIp('203.0.113.7', SECRET)
    expect(await verifyClientIp('203.0.113.7', signature, SECRET)).toBe(true)
  })

  it('rejects another IP, another secret or a malformed signature', async () => {
    const signature = await signClientIp('203.0.113.7', SECRET)
    expect(await verifyClientIp('203.0.113.8', signature, SECRET)).toBe(false)
    expect(
      await verifyClientIp(
        '203.0.113.7',
        signature,
        'another-secret-with-at-least-32-characters',
      ),
    ).toBe(false)
    expect(await verifyClientIp('203.0.113.7', 'not-hex', SECRET)).toBe(false)
  })
})

describe('applyForwardedClientIp', () => {
  const signedRequest = async (ip: string, method = 'GET') =>
    new Request(URL_GET_SESSION, {
      method,
      headers: {
        cookie: 'belouga.session_token=abc',
        'x-forwarded-for': '10.1.2.3',
        [CLIENT_IP_HEADER]: ip,
        [CLIENT_IP_SIGNATURE_HEADER]: await signClientIp(ip, SECRET),
      },
    })

  it('replaces x-forwarded-for with the signed visitor IP', async () => {
    const result = await applyForwardedClientIp(
      await signedRequest('203.0.113.7'),
      SECRET,
    )

    expect(result.headers.get('x-forwarded-for')).toBe('203.0.113.7')
    expect(result.headers.get('cookie')).toBe('belouga.session_token=abc')
    expect(result.headers.get(CLIENT_IP_HEADER)).toBeNull()
  })

  it('ignores a forged signature (a client cannot choose its own IP)', async () => {
    const request = new Request(URL_GET_SESSION, {
      headers: {
        'x-forwarded-for': '10.1.2.3',
        [CLIENT_IP_HEADER]: '198.51.100.1',
        [CLIENT_IP_SIGNATURE_HEADER]: 'ab'.repeat(32),
      },
    })

    const result = await applyForwardedClientIp(request, SECRET)

    expect(result).toBe(request)
    expect(result.headers.get('x-forwarded-for')).toBe('10.1.2.3')
  })

  it('leaves requests without the headers or with another method untouched', async () => {
    const plain = new Request(URL_GET_SESSION)
    expect(await applyForwardedClientIp(plain, SECRET)).toBe(plain)

    const post = await signedRequest('203.0.113.7', 'POST')
    expect(await applyForwardedClientIp(post, SECRET)).toBe(post)
  })
})
