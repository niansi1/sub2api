import { describe, expect, it } from 'vitest'
import en from '../locales/en'
import zh from '../locales/zh'
import { translateSpatial } from '../locales'

type LocaleObj = Record<string, unknown>

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return prefix ? [prefix] : []
  }
  return Object.entries(value as LocaleObj).flatMap(([k, v]) =>
    flattenKeys(v, prefix ? `${prefix}.${k}` : k)
  )
}

function collectLeafValues(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (value === null || typeof value !== 'object') return []
  return Object.values(value as LocaleObj).flatMap((v) => collectLeafValues(v))
}

function collectSpatialCalls(source: string): string[] {
  const keys = new Set<string>()
  const re = /\b(?:st|sst)\s*\(\s*(['"])([^'"\r\n]+)\1/g
  for (const m of source.matchAll(re)) {
    const key = m[2]
    if (!key.endsWith('.')) {
      keys.add(key)
    }
  }
  return [...keys]
}

describe('spatial locale completeness', () => {
  const enKeys = new Set(flattenKeys(en))
  const zhKeys = new Set(flattenKeys(zh))

  it('keeps English and Chinese spatial schemas identical', () => {
    expect([...enKeys].filter((k) => !zhKeys.has(k)).sort()).toEqual([])
    expect([...zhKeys].filter((k) => !enKeys.has(k)).sort()).toEqual([])
  })

  it('has non-empty string values for every spatial locale leaf', () => {
    for (const [lang, tree] of Object.entries({ en, zh })) {
      const empties = flattenKeys(tree).filter((key) => {
        let cur: unknown = tree
        for (const seg of key.split('.')) {
          cur = (cur as LocaleObj)[seg]
        }
        return typeof cur !== 'string' || cur.trim() === ''
      })
      expect(empties, `${lang} has empty spatial locale entries`).toEqual([])
    }
  })

  it('contains every statically referenced st() and sst() key under src/spatial', () => {
    const files = import.meta.glob('../**/*.{ts,vue}', {
      query: '?raw',
      import: 'default',
      eager: true
    }) as Record<string, string>

    const used = [
      ...new Set(
        Object.entries(files)
          .filter(([p]) => !p.includes('/__tests__/'))
          .flatMap(([, src]) => collectSpatialCalls(src))
      )
    ].sort()

    expect(used.length).toBeGreaterThan(10)
    expect(used.filter((k) => !enKeys.has(k))).toEqual([])
    expect(used.filter((k) => !zhKeys.has(k))).toEqual([])
  })

  it('keeps HUBU304Lidar homepage and auth locales strictly non-commercial and free of forbidden group labels', () => {
    const forbidden = /课题组|Research Group|\bLab\b|按量计费|订阅转|畅用|套餐/
    const homeStrings = [...collectLeafValues(zh.home), ...collectLeafValues(en.home)]
    const offenders = homeStrings.filter((text) => forbidden.test(text))
    expect(offenders).toEqual([])
  })

  it('resolves locale variants and falls back cleanly for unknown keys', () => {
    expect(translateSpatial('zh-CN', 'glass.modes.clear')).toBe(zh.glass.modes.clear)
    expect(translateSpatial('en-US', 'glass.modes.prism')).toBe(en.glass.modes.prism)
    expect(translateSpatial('fr', 'glass.modes.regular')).toBe(en.glass.modes.regular)
    expect(translateSpatial('en', 'nonexistent.key')).toBe('nonexistent.key')
  })
})
