import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import {
  clearLiquidGlassCache,
  computeAspectCompensation,
  computeSnellBezelDisplacement,
  convexSquircleSurface,
  generateLiquidGlassMap,
  generateLiquidGlassSpecularMap,
  OPTICAL_SHAPE_SPECS,
  roundedBoxSdf,
  supportsBackdropSvgFilter,
  type LiquidGlassShape
} from '../utils/liquidGlass'

const currentDir = dirname(fileURLToPath(import.meta.url))

describe('liquidGlass Snell optical engine', () => {
  afterEach(() => {
    clearLiquidGlassCache()
  })

  it('computes accurate signed distance for rounded box interior, boundary, and exterior', () => {
    expect(roundedBoxSdf(0, 0, 50, 30, 10)).toBe(-30)
    expect(roundedBoxSdf(50, 0, 50, 30, 10)).toBe(0)
    expect(roundedBoxSdf(60, 0, 50, 30, 10)).toBe(10)
    // Oversized radius safely clamped to min(bx, by) without NaN
    expect(Number.isFinite(roundedBoxSdf(0, 0, 10, 20, 999))).toBe(true)
  })

  it('produces flat plateau slope 0 at t >= 1 and positive slope along the bevel', () => {
    expect(convexSquircleSurface(1)).toEqual({ height: 1, slope: 0 })
    expect(convexSquircleSurface(1.5)).toEqual({ height: 1, slope: 0 })
    const mid = convexSquircleSurface(0.35)
    expect(mid.height).toBeGreaterThan(0)
    expect(mid.height).toBeLessThan(1)
    expect(mid.slope).toBeGreaterThan(0)
  })

  it('obeys Snell law: zero displacement on center plateau, stronger bending for higher IOR', () => {
    expect(computeSnellBezelDisplacement(0)).toBe(0)
    expect(computeSnellBezelDisplacement(-0.2)).toBe(0)
    expect(computeSnellBezelDisplacement(1)).toBe(0)
    expect(computeSnellBezelDisplacement(1.5)).toBe(0)

    const lowIor = computeSnellBezelDisplacement(0.25, 1.25)
    const highIor = computeSnellBezelDisplacement(0.25, 1.65)
    expect(lowIor).toBeGreaterThan(0)
    expect(highIor).toBeGreaterThan(lowIor)
    expect(highIor).toBeLessThanOrEqual(1)

    // Degenerate IOR safely clamped without NaN
    expect(Number.isFinite(computeSnellBezelDisplacement(0.25, 0.5))).toBe(true)
  })

  it('defines four aspect-matched optical lens profiles', () => {
    const shapes: LiquidGlassShape[] = ['pill', 'chip', 'card', 'sheet']
    for (const shape of shapes) {
      const spec = OPTICAL_SHAPE_SPECS[shape]
      expect(spec.width).toBeGreaterThan(0)
      expect(spec.height).toBeGreaterThan(0)
      expect(spec.ior).toBeGreaterThan(1.4)
    }
  })

  it('computes balanced aspect compensation for wide pills and tall sheets under objectBoundingBox', () => {
    const pillComp = computeAspectCompensation(384, 64)
    expect(pillComp.xScale).toBeLessThan(0.5)
    expect(pillComp.xScale).toBeGreaterThanOrEqual(0.22)
    expect(pillComp.yScale).toBe(1)

    const sheetComp = computeAspectCompensation(240, 300)
    expect(sheetComp.xScale).toBe(1)
    expect(sheetComp.yScale).toBeLessThanOrEqual(1)
    expect(sheetComp.yScale).toBeGreaterThan(0.5)
  })

  it('uses objectBoundingBox primitiveUnits and duplicate blur edgeMode in LiquidGlassDefs SVG', () => {
    const defsSource = readFileSync(resolve(currentDir, '../components/LiquidGlassDefs.vue'), 'utf8')
    expect(defsSource).toContain('primitiveUnits="objectBoundingBox"')
    expect(defsSource).toContain('edgeMode="duplicate"')
    expect(defsSource).toContain('width="1"')
    expect(defsSource).toContain('height="1"')
    expect(defsSource).not.toContain('width="100%"\n          height="100%"\n        />')
  })

  it('handles canvas map generation and capability detection safely in jsdom', () => {
    expect(typeof supportsBackdropSvgFilter()).toBe('boolean')
    expect(typeof generateLiquidGlassMap('pill')).toBe('string')
    expect(typeof generateLiquidGlassSpecularMap('card')).toBe('string')
  })
})
