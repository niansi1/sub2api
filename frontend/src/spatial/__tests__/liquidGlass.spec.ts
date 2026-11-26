import { afterEach, describe, expect, it } from 'vitest'
import {
  clearLiquidGlassCache,
  computeSnellBezelDisplacement,
  convexSquircleSurface,
  generateLiquidGlassMap,
  generateLiquidGlassSpecularMap,
  OPTICAL_SHAPE_SPECS,
  roundedBoxSdf,
  supportsBackdropSvgFilter,
  type LiquidGlassShape
} from '../utils/liquidGlass'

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

  it('handles canvas map generation and capability detection safely in jsdom', () => {
    expect(typeof supportsBackdropSvgFilter()).toBe('boolean')
    expect(typeof generateLiquidGlassMap('pill')).toBe('string')
    expect(typeof generateLiquidGlassSpecularMap('card')).toBe('string')
  })
})
