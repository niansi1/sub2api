import { dirname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DEFAULT_SRC_ROOT = resolve(__dirname, '..')

/**
 * Upstream-relative paths inside `frontend/src/` redirected transparently at build/dev time
 * to our isolated `frontend/src/spatial/overrides/` implementations.
 *
 * Keeping all UI customization behind this Vite overlay leaves every upstream `.vue`, `.ts`,
 * i18n locale, and `tailwind.config.js` untouched so `git merge upstream/main` stays conflict-free.
 */
export const SPATIAL_OVERRIDE_MAP = Object.freeze({
  'views/HomeView.vue': 'spatial/overrides/views/HomeView.vue',
  'views/admin/DashboardView.vue': 'spatial/overrides/views/admin/DashboardView.vue',
  'views/user/DashboardView.vue': 'spatial/overrides/views/user/DashboardView.vue',
  'components/layout/AppLayout.vue': 'spatial/overrides/components/layout/AppLayout.vue',
  'components/layout/AppHeader.vue': 'spatial/overrides/components/layout/AppHeader.vue',
  'components/layout/AuthLayout.vue': 'spatial/overrides/components/layout/AuthLayout.vue',
  'components/common/Toast.vue': 'spatial/overrides/components/common/Toast.vue',
  'components/user/dashboard/UserDashboardStats.vue':
    'spatial/overrides/components/user/dashboard/UserDashboardStats.vue',
  'components/user/dashboard/UserDashboardCharts.vue':
    'spatial/overrides/components/user/dashboard/UserDashboardCharts.vue',
  'components/user/dashboard/UserDashboardQuickActions.vue':
    'spatial/overrides/components/user/dashboard/UserDashboardQuickActions.vue',
  'components/user/dashboard/UserDashboardRecentUsage.vue':
    'spatial/overrides/components/user/dashboard/UserDashboardRecentUsage.vue'
})

function toPosix(filePath) {
  return filePath.replace(/\\/g, '/')
}

function stripQuery(id) {
  const idx = id.indexOf('?')
  return idx === -1 ? { path: id, query: '' } : { path: id.slice(0, idx), query: id.slice(idx) }
}

/**
 * Injects `@/spatial/bootstrap` right after `./style.css` in `src/main.ts` so CSS cascade
 * order is deterministic while `src/main.ts` remains byte-for-byte identical to upstream.
 */
export function injectSpatialBootstrap(code) {
  if (code.includes('@/spatial/bootstrap')) {
    return code
  }
  const styleImportRe = /(import[ \t]+['"]\.\/style\.css['"][ \t]*;?)/
  if (styleImportRe.test(code)) {
    return code.replace(styleImportRe, "$1\nimport '@/spatial/bootstrap'")
  }
  return `import '@/spatial/bootstrap'\n${code}`
}

/**
 * Resolves a normalized `src`-relative path against `SPATIAL_OVERRIDE_MAP`.
 * Returns the override absolute path (preserving query string) or `null`.
 */
export function lookupSpatialOverride(resolvedId, importer, srcRoot = DEFAULT_SRC_ROOT) {
  if (!resolvedId) return null
  const { path: cleanPath, query } = stripQuery(resolvedId)
  const rel = toPosix(relative(srcRoot, cleanPath))
  if (rel.startsWith('..') || rel.startsWith('/')) return null

  const overrideRel = SPATIAL_OVERRIDE_MAP[rel]
  if (!overrideRel) return null

  const overrideAbs = resolve(srcRoot, overrideRel)
  if (importer) {
    const cleanImporter = toPosix(stripQuery(importer).path)
    // Prevent self-redirect loops and keep Vue SFC virtual sub-blocks (`?vue&type=...`)
    // bound to the upstream SFC when imported via `?upstream`.
    if (cleanImporter === toPosix(overrideAbs) || cleanImporter === toPosix(cleanPath)) {
      return null
    }
  }
  return `${overrideAbs}${query}`
}

/**
 * Vite plugin enabling the zero-conflict Spatial Liquid Glass UI overlay.
 * Pass `{ enabled: false }` (or set `VITE_DISABLE_SPATIAL_UI=1`) to build pure upstream UI.
 */
export function spatialUiPlugin(options = {}) {
  const { enabled = true, srcRoot = DEFAULT_SRC_ROOT } = options
  if (!enabled) {
    return {
      name: 'spatial-liquid-glass-ui-disabled'
    }
  }

  const mainEntryAbs = toPosix(resolve(srcRoot, 'main.ts'))

  return {
    name: 'spatial-liquid-glass-ui',
    enforce: 'pre',

    async config() {
      const [{ default: tailwindcss }, { default: autoprefixer }, { default: spatialTailwindConfig }] =
        await Promise.all([
          import('tailwindcss'),
          import('autoprefixer'),
          import('./tailwind.spatial.config.mjs')
        ])

      return {
        css: {
          postcss: {
            plugins: [tailwindcss(spatialTailwindConfig), autoprefixer()]
          }
        }
      }
    },

    async resolveId(source, importer, resolveOptions) {
      if (!source || source.startsWith('\0') || source.startsWith('data:')) {
        return null
      }

      // Escape hatch: `import UpstreamFoo from '@/views/HomeView.vue?upstream'`
      if (source.endsWith('?upstream')) {
        const stripped = source.slice(0, -'?upstream'.length)
        return this.resolve(stripped, importer, { ...resolveOptions, skipSelf: true })
      }

      // Fast path: inspect relative, alias (`@/`), POSIX absolute, and Windows drive-letter absolute paths
      // (Vite's built-in alias plugin resolves `@/...` to `C:\...` on Windows before `resolveId` runs)
      const isLocalCandidate =
        source.startsWith('.') ||
        source.startsWith('/') ||
        source.startsWith('@/') ||
        isAbsolute(source) ||
        /^[A-Za-z]:[\\/]/.test(source)
      if (!isLocalCandidate) {
        return null
      }

      const resolved = await this.resolve(source, importer, { ...resolveOptions, skipSelf: true })
      if (!resolved || resolved.external) {
        return null
      }

      const overrideId = lookupSpatialOverride(resolved.id, importer, srcRoot)
      if (!overrideId) {
        return null
      }

      return { id: overrideId, external: false }
    },

    transform(code, id) {
      const cleanId = toPosix(stripQuery(id).path)
      if (cleanId !== mainEntryAbs) {
        return null
      }
      const nextCode = injectSpatialBootstrap(code)
      if (nextCode === code) {
        return null
      }
      return { code: nextCode, map: null }
    }
  }
}

export default spatialUiPlugin
