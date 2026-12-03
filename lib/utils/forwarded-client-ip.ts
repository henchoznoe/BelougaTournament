/**
 * File: lib/utils/forwarded-client-ip.ts
 * Description: Carries the visitor's IP from the admin proxy to the auth session endpoint, signed so it cannot be spoofed.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

/**
 * Why: the proxy checks the session by calling `/api/auth/get-session` itself.
 * That server-to-server call carries the server's IP, not the visitor's, and
 * Vercel overwrites `x-forwarded-for` / `x-real-ip` on it. Better Auth then put
 * every admin navigation in one shared rate-limit bucket and started answering
 * 429, which logged admins out. The proxy now sends the visitor IP in a custom
 * header with an HMAC signature; the auth route trusts it only when the
 * signature matches, so a client cannot pick its own IP to dodge rate limits.
 *
 * Uses Web Crypto only, so it runs in the proxy and in the Node route handler.
 */

export const CLIENT_IP_HEADER = 'x-belouga-client-ip'
export const CLIENT_IP_SIGNATURE_HEADER = 'x-belouga-client-ip-signature'

// IPv4, IPv6 or IPv4-mapped IPv6; Better Auth validates the exact format later.
const IP_PATTERN = /^[0-9a-f:.]{2,45}$/i

/** The visitor IP as seen by the platform (first `x-forwarded-for` hop, else `x-real-ip`). */
export const readClientIp = (headers: Headers): string | null => {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const candidate = forwarded || headers.get('x-real-ip')?.trim()
  return candidate && IP_PATTERN.test(candidate) ? candidate : null
}

const encoder = new TextEncoder()

const hmacKey = (secret: string) =>
  crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), byte =>
    byte.toString(16).padStart(2, '0'),
  ).join('')

const fromHex = (hex: string): Uint8Array<ArrayBuffer> | null => {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2 !== 0) return null
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2))
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

/** Signs an IP so the auth route can check it really came from the proxy. */
export const signClientIp = async (
  ip: string,
  secret: string,
): Promise<string> => {
  const key = await hmacKey(secret)
  return toHex(
    await crypto.subtle.sign('HMAC', key, encoder.encode(`client-ip:${ip}`)),
  )
}

/** Constant-time check of a signature produced by `signClientIp`. */
export const verifyClientIp = async (
  ip: string,
  signature: string,
  secret: string,
): Promise<boolean> => {
  const bytes = fromHex(signature)
  if (!bytes) return false
  const key = await hmacKey(secret)
  return crypto.subtle.verify(
    'HMAC',
    key,
    bytes,
    encoder.encode(`client-ip:${ip}`),
  )
}

/**
 * Returns the request Better Auth should see. A GET request carrying a valid
 * proxy signature gets the visitor IP as its `x-forwarded-for`; any other
 * request is returned untouched (Better Auth never reads the custom headers).
 */
export const applyForwardedClientIp = async (
  request: Request,
  secret: string,
): Promise<Request> => {
  const ip = request.headers.get(CLIENT_IP_HEADER)
  const signature = request.headers.get(CLIENT_IP_SIGNATURE_HEADER)
  if (request.method !== 'GET' || !ip || !signature) return request
  if (!IP_PATTERN.test(ip) || !(await verifyClientIp(ip, signature, secret))) {
    return request
  }
  const headers = new Headers(request.headers)
  headers.set('x-forwarded-for', ip)
  headers.delete(CLIENT_IP_HEADER)
  headers.delete(CLIENT_IP_SIGNATURE_HEADER)
  return new Request(request.url, { method: 'GET', headers })
}
