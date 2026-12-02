/**
 * File: tests/architecture/no-data-cache.test.ts
 * Description: Guards the "no server data cache" rule: every read hits the database per request.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(__dirname, '../..')
const SCANNED_DIRS = ['app', 'components', 'lib']
const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx'])

/** Crawler-facing only; never rendered for players or admins. */
const ALLOWED_FILES = new Set(['app/sitemap.ts'])

const FORBIDDEN = [
  { label: "'use cache' directive", pattern: /['"]use cache(?::[^'"]*)?['"]/ },
  { label: 'cacheTag()', pattern: /\bcacheTag\s*\(/ },
  { label: 'unstable_cache', pattern: /\bunstable_cache\b/ },
  { label: 'revalidateTag()', pattern: /\brevalidateTag\s*\(/ },
  { label: 'updateTag()', pattern: /\bupdateTag\s*\(/ },
]

const listSourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap(entry => {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) return listSourceFiles(full)
    return SOURCE_EXTENSIONS.has(path.extname(entry)) ? [full] : []
  })

describe('server data caching', () => {
  it('is never reintroduced outside the crawler-only allowlist', () => {
    const violations = SCANNED_DIRS.flatMap(dir =>
      listSourceFiles(path.join(ROOT, dir)),
    ).flatMap(file => {
      const relative = path.relative(ROOT, file).split(path.sep).join('/')
      if (ALLOWED_FILES.has(relative)) return []
      const source = readFileSync(file, 'utf8')
      return FORBIDDEN.filter(({ pattern }) => pattern.test(source)).map(
        ({ label }) => `${relative}: ${label}`,
      )
    })

    expect(violations).toEqual([])
  })

  it('keeps the sitemap as the only cached scope', () => {
    const sitemap = readFileSync(path.join(ROOT, 'app/sitemap.ts'), 'utf8')
    expect(sitemap).toMatch(/'use cache'/)
    expect(sitemap).toMatch(/cacheLife\('hours'\)/)
  })
})
