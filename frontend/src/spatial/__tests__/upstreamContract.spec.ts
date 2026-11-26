import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SPATIAL_OVERRIDE_MAP } from '../vite-plugin.mjs'

const dir = dirname(fileURLToPath(import.meta.url))
const srcRoot = resolve(dir, '../..')

describe('upstream isolation and security contracts', () => {
  it('ensures every registered overlay target has both an upstream file and a spatial override', () => {
    for (const [upstreamRel, overrideRel] of Object.entries(SPATIAL_OVERRIDE_MAP)) {
      const upstreamPath = resolve(srcRoot, upstreamRel)
      const overridePath = resolve(srcRoot, overrideRel)
      expect(existsSync(upstreamPath), `Missing upstream file: ${upstreamRel}`).toBe(true)
      expect(existsSync(overridePath), `Missing spatial override: ${overrideRel}`).toBe(true)
    }
  })

  it('keeps zero deprecated home.lidar.* keys inside src/spatial production files', () => {
    const files = import.meta.glob('../**/*.{ts,vue}', {
      query: '?raw',
      import: 'default',
      eager: true
    }) as Record<string, string>

    const offenders = Object.entries(files)
      .filter(([path]) => !path.includes('/__tests__/'))
      .filter(([, source]) => source.includes('home.lidar.'))
      .map(([path]) => path)

    expect(offenders).toEqual([])
  })

  it('maintains URL sanitization in spatial HomeView, AppHeader, and AuthLayout overrides', () => {
    const home = readFileSync(resolve(srcRoot, 'spatial/overrides/views/HomeView.vue'), 'utf8')
    const header = readFileSync(
      resolve(srcRoot, 'spatial/overrides/components/layout/AppHeader.vue'),
      'utf8'
    )
    const auth = readFileSync(
      resolve(srcRoot, 'spatial/overrides/components/layout/AuthLayout.vue'),
      'utf8'
    )

    expect(home).toContain("import { sanitizeUrl } from '@/utils/url'")
    expect(home).toContain('allowRelative: true')
    expect(home).toContain('allowDataUrl: true')
    expect(header).toContain("import { sanitizeUrl } from '@/utils/url'")
    expect(header).toContain('sanitizeUrl(appStore.docUrl)')
    expect(auth).toContain("import { sanitizeUrl } from '@/utils/url'")
  })
})
