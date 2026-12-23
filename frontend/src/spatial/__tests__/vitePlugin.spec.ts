import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  SPATIAL_OVERRIDE_MAP,
  injectSpatialBootstrap,
  lookupSpatialOverride,
  spatialUiPlugin
} from '../vite-plugin.mjs'

const FAKE_SRC = resolve('/workspace/frontend/src')

describe('spatialUiPlugin overlay architecture', () => {
  it('maps every registered upstream path to its spatial override', () => {
    expect(SPATIAL_OVERRIDE_MAP['components/common/Toast.vue']).toBe(
      'spatial/overrides/components/common/Toast.vue'
    )
    for (const [upstreamRel, overrideRel] of Object.entries(SPATIAL_OVERRIDE_MAP)) {
      const upstreamAbs = resolve(FAKE_SRC, upstreamRel)
      const expectedAbs = resolve(FAKE_SRC, overrideRel)
      expect(lookupSpatialOverride(upstreamAbs, '/workspace/frontend/src/router/index.ts', FAKE_SRC)).toBe(
        expectedAbs
      )
    }
  })

  it('preserves Vite query parameters during override resolution', () => {
    const upstreamWithQuery = `${resolve(FAKE_SRC, 'views/HomeView.vue')}?vue&type=style&index=0`
    const result = lookupSpatialOverride(
      upstreamWithQuery,
      resolve(FAKE_SRC, 'router/index.ts'),
      FAKE_SRC
    )
    expect(result).toBe(
      `${resolve(FAKE_SRC, 'spatial/overrides/views/HomeView.vue')}?vue&type=style&index=0`
    )
  })

  it('prevents infinite self-redirect when importer is already the override file or upstream SFC sub-block', () => {
    const upstreamAbs = resolve(FAKE_SRC, 'views/HomeView.vue')
    const overrideAbs = resolve(FAKE_SRC, 'spatial/overrides/views/HomeView.vue')
    expect(lookupSpatialOverride(upstreamAbs, overrideAbs, FAKE_SRC)).toBeNull()
    // Vue SFC virtual sub-block (`?vue&type=style`) imported by upstream file itself via `?upstream`
    expect(
      lookupSpatialOverride(`${upstreamAbs}?vue&type=style&index=0`, upstreamAbs, FAKE_SRC)
    ).toBeNull()
  })

  it('returns null for non-overridden upstream files and external paths', () => {
    expect(
      lookupSpatialOverride(
        resolve(FAKE_SRC, 'views/admin/AccountsView.vue'),
        resolve(FAKE_SRC, 'router/index.ts'),
        FAKE_SRC
      )
    ).toBeNull()
    expect(lookupSpatialOverride('/outside/node_modules/vue/index.js', undefined, FAKE_SRC)).toBeNull()
  })

  it('injects @/spatial/bootstrap immediately after ./style.css and stays idempotent', () => {
    const source = `import App from './App.vue'\nimport './style.css'\nbootstrap()\n`
    const once = injectSpatialBootstrap(source)
    expect(once).toContain("import './style.css'\nimport '@/spatial/bootstrap'")
    expect(injectSpatialBootstrap(once)).toBe(once)
  })

  it('prepends bootstrap import cleanly when ./style.css is absent', () => {
    const source = `import App from './App.vue'\n`
    expect(injectSpatialBootstrap(source)).toBe(`import '@/spatial/bootstrap'\n${source}`)
  })

  it('returns a no-op plugin when disabled via VITE_DISABLE_SPATIAL_UI=1', () => {
    const plugin = spatialUiPlugin({ enabled: false })
    expect(plugin.name).toBe('spatial-liquid-glass-ui-disabled')
    expect('resolveId' in plugin).toBe(false)
  })

  it('supports the ?upstream escape hatch inside resolveId', async () => {
    const plugin = spatialUiPlugin({ enabled: true, srcRoot: FAKE_SRC }) as {
      resolveId: (
        this: { resolve: ReturnType<typeof vi.fn> },
        source: string,
        importer?: string,
        opts?: Record<string, unknown>
      ) => Promise<unknown>
    }
    const mockResolve = vi.fn().mockResolvedValue({
      id: resolve(FAKE_SRC, 'views/HomeView.vue'),
      external: false
    })

    const result = await plugin.resolveId.call(
      { resolve: mockResolve },
      '@/views/HomeView.vue?upstream',
      resolve(FAKE_SRC, 'spatial/overrides/views/HomeView.vue'),
      {}
    )

    expect(mockResolve).toHaveBeenCalledWith(
      '@/views/HomeView.vue',
      resolve(FAKE_SRC, 'spatial/overrides/views/HomeView.vue'),
      { skipSelf: true }
    )
    expect(result).toEqual({
      id: resolve(FAKE_SRC, 'views/HomeView.vue'),
      external: false
    })
  })

  it('intercepts Windows drive-letter absolute paths after Vite alias resolution inside resolveId', async () => {
    const winSrcRoot = resolve('C:\\workspace\\frontend\\src')
    const plugin = spatialUiPlugin({ enabled: true, srcRoot: winSrcRoot }) as {
      resolveId: (
        this: { resolve: ReturnType<typeof vi.fn> },
        source: string,
        importer?: string,
        opts?: Record<string, unknown>
      ) => Promise<unknown>
    }

    const cases = [
      {
        source: 'C:\\workspace\\frontend\\src\\views\\HomeView.vue',
        resolvedId: resolve(winSrcRoot, 'views/HomeView.vue'),
        expectedId: resolve(winSrcRoot, 'spatial/overrides/views/HomeView.vue')
      },
      {
        source: 'C:/workspace/frontend/src/components/common/Toast.vue',
        resolvedId: resolve(winSrcRoot, 'components/common/Toast.vue'),
        expectedId: resolve(winSrcRoot, 'spatial/overrides/components/common/Toast.vue')
      }
    ]

    for (const tc of cases) {
      const mockResolve = vi.fn().mockResolvedValue({ id: tc.resolvedId, external: false })
      const result = await plugin.resolveId.call(
        { resolve: mockResolve },
        tc.source,
        resolve(winSrcRoot, 'App.vue'),
        {}
      )
      expect(mockResolve).toHaveBeenCalledTimes(1)
      expect(result).toEqual({ id: tc.expectedId, external: false })
    }
  })
})
