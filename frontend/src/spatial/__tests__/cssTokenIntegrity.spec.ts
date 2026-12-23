import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const currentDir = dirname(fileURLToPath(import.meta.url))
const stylesDir = resolve(currentDir, '../styles')
const upstreamStyleCssPath = resolve(currentDir, '../../style.css')

function extractDefinedVars(source: string): Set<string> {
  const vars = new Set<string>()
  for (const match of source.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
    vars.add(match[1])
  }
  // Inline Vue style object keys like `'--lg-mx': ...`
  for (const match of source.matchAll(/['"](--[a-zA-Z0-9_-]+)['"]\s*:/g)) {
    vars.add(match[1])
  }
  return vars
}

function extractVarRefsWithoutFallback(source: string): string[] {
  const refs: string[] = []
  for (const match of source.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(,|\))/g)) {
    if (match[2] !== ',') {
      refs.push(match[1])
    }
  }
  return refs
}

function extractPaletteBlock(css: string, selector: string): string {
  const idx = css.indexOf(selector)
  if (idx === -1) return ''
  const open = css.indexOf('{', idx)
  const close = css.indexOf('}', open)
  return open !== -1 && close !== -1 ? css.slice(open + 1, close) : ''
}

describe('OCULI G2 CSS token integrity & Lite Mode optical contract', () => {
  it('defines every var(--*) without fallback referenced across frontend/src/spatial/**/*.{css,vue}', () => {
    const globalSources = [
      readFileSync(resolve(stylesDir, 'theme-palettes.css'), 'utf8'),
      readFileSync(resolve(stylesDir, 'liquid-glass.css'), 'utf8'),
      readFileSync(resolve(stylesDir, 'cockpit-system.css'), 'utf8'),
      readFileSync(upstreamStyleCssPath, 'utf8')
    ]

    const globalDefined = new Set<string>()
    for (const src of globalSources) {
      for (const name of extractDefinedVars(src)) {
        globalDefined.add(name)
      }
    }

    const spatialFiles = import.meta.glob('../**/*.{css,vue}', {
      query: '?raw',
      import: 'default',
      eager: true
    }) as Record<string, string>

    const missing: Array<{ file: string; token: string }> = []
    let totalRefsChecked = 0

    for (const [filePath, source] of Object.entries(spatialFiles)) {
      if (filePath.includes('/__tests__/')) continue
      const localDefined = extractDefinedVars(source)
      for (const token of extractVarRefsWithoutFallback(source)) {
        totalRefsChecked += 1
        if (!globalDefined.has(token) && !localDefined.has(token)) {
          missing.push({ file: filePath, token })
        }
      }
    }

    expect(totalRefsChecked).toBeGreaterThan(100)
    expect(missing).toEqual([])
  })

  it('keeps identical token schemas across all 4 optical palettes (glacier, astral, magma, prism)', () => {
    const palettesCss = readFileSync(resolve(stylesDir, 'theme-palettes.css'), 'utf8')
    const selectors = [
      ":root[data-color-theme='glacier']",
      ":root[data-color-theme='astral']",
      ":root[data-color-theme='magma']",
      ":root[data-color-theme='prism']"
    ]

    const schemas = selectors.map((sel) =>
      [...extractDefinedVars(extractPaletteBlock(palettesCss, sel))].sort()
    )

    expect(schemas[0].length).toBeGreaterThan(30)
    for (let i = 1; i < schemas.length; i += 1) {
      expect(schemas[i], `Palette mismatch for ${selectors[i]}`).toEqual(schemas[0])
    }
  })

  it('eliminates .modal-overlay nested backdrop-filter suppression and guarantees 0-blur Lite Mode filter tokens', () => {
    const liquidGlassCss = readFileSync(resolve(stylesDir, 'liquid-glass.css'), 'utf8')
    const modalOverlayBlock = extractPaletteBlock(liquidGlassCss, '.modal-overlay')
    expect(modalOverlayBlock).toContain('backdrop-filter: none')
    expect(modalOverlayBlock).not.toContain('blur(')

    const liteBlock = extractPaletteBlock(liquidGlassCss, ":root[data-ui-effects='lite']")
    for (const token of [
      '--lg-filter-pill: none',
      '--lg-filter-chip: none',
      '--lg-filter-card: none',
      '--lg-filter-sheet: none',
      '--lg-filter-control: none',
      '--lg-filter-chrome: none',
      '--lg-filter-popover: none',
      '--lg-filter-badge: none'
    ]) {
      expect(liteBlock).toContain(token)
    }
  })

  it('bans truncated `:global(ancestor) .child` selectors inside Vue SFCs', () => {
    const vueFiles = import.meta.glob('../**/*.vue', {
      query: '?raw',
      import: 'default',
      eager: true
    }) as Record<string, string>

    const offenders: Array<{ file: string; match: string }> = []
    const badGlobalRe = /:global\([^)]+\)\s+[^\s{,]+/g

    for (const [filePath, source] of Object.entries(vueFiles)) {
      if (filePath.includes('/__tests__/')) continue
      for (const match of source.matchAll(badGlobalRe)) {
        offenders.push({ file: filePath, match: match[0] })
      }
    }

    expect(offenders).toEqual([])
  })
})
