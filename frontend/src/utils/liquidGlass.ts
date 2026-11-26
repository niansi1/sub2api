/**
 * Apple Liquid Glass Optical Engine
 * Generates Rounded-Rect Signed Distance Field (SDF) convex-bezel displacement maps
 * for SVG <feDisplacementMap> + 3-pass RGB chromatic aberration.
 *
 * Inspired by open-source Liquid Glass web refraction techniques
 * (SDF convex squircle profile -> R/G displacement channels + Chromium backdrop-filter: url()).
 */

export type LiquidGlassShape = 'pill' | 'card' | 'sheet'

interface MapSpec {
  width: number
  height: number
  radiusRatio: number // corner radius relative to min(width, height)
  bezelWidth: number // optical curved bevel width in pixels
}

const SHAPE_SPECS: Record<LiquidGlassShape, MapSpec> = {
  pill: { width: 256, height: 80, radiusRatio: 0.49, bezelWidth: 22 },
  card: { width: 256, height: 192, radiusRatio: 0.17, bezelWidth: 26 },
  sheet: { width: 220, height: 256, radiusRatio: 0.16, bezelWidth: 30 }
}

const cachedMaps: Partial<Record<LiquidGlassShape, string>> = {}

/**
 * Signed distance to a centered rounded rectangle of half-size (bx, by) and corner radius r.
 * Negative inside, 0 on boundary, positive outside.
 */
function roundedBoxSdf(px: number, py: number, bx: number, by: number, r: number): number {
  const qx = Math.abs(px) - bx + r
  const qy = Math.abs(py) - by + r
  const ox = Math.max(qx, 0)
  const oy = Math.max(qy, 0)
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r
}

/**
 * Convex squircle optical bezel height slope (Apple Liquid Glass profile).
 * t in [0, 1]: 0 at outer glass rim, 1 at inner flat plateau.
 */
function convexBezelSlope(t: number): number {
  const clamped = Math.max(0.001, Math.min(0.999, t))
  const inv = 1 - clamped
  // Height h(t) = (1 - (1 - t)^4)^(1/4) -> smooth steep bevel at rim, zero slope at plateau
  const h = Math.pow(1 - Math.pow(inv, 4), 0.25)
  const dhdt = Math.pow(inv, 3) / Math.max(0.06, Math.pow(h, 3))
  // Compress extreme edge infinity smoothly via tanh for crisp non-aliased refraction
  return Math.tanh(dhdt * 0.55)
}

/**
 * Generates a PNG data URL encoding the 2D optical refraction vector field:
 * - Red channel: X displacement (128 = neutral)
 * - Green channel: Y displacement (128 = neutral)
 * - Blue channel: 128 (neutral)
 */
export function generateLiquidGlassMap(shape: LiquidGlassShape): string {
  if (cachedMaps[shape]) {
    return cachedMaps[shape] as string
  }
  if (typeof document === 'undefined') {
    return ''
  }

  const spec = SHAPE_SPECS[shape]
  const { width, height, radiusRatio, bezelWidth } = spec

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  let ctx: CanvasRenderingContext2D | null = null
  try {
    ctx = canvas.getContext('2d')
  } catch {
    return ''
  }
  if (!ctx) return ''

  const imgData = ctx.createImageData(width, height)
  const data = imgData.data

  const halfW = width * 0.5
  const halfH = height * 0.5
  const radius = Math.min(width, height) * radiusRatio
  const eps = 0.75

  for (let y = 0; y < height; y++) {
    const py = y + 0.5 - halfH
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW
      const sd = roundedBoxSdf(px, py, halfW - 1, halfH - 1, radius)

      let dx = 0
      let dy = 0

      if (sd <= 0 && sd >= -bezelWidth) {
        // Compute inward SDF normal via central differences
        const gx =
          roundedBoxSdf(px + eps, py, halfW - 1, halfH - 1, radius) -
          roundedBoxSdf(px - eps, py, halfW - 1, halfH - 1, radius)
        const gy =
          roundedBoxSdf(px, py + eps, halfW - 1, halfH - 1, radius) -
          roundedBoxSdf(px, py - eps, halfW - 1, halfH - 1, radius)
        const len = Math.hypot(gx, gy) || 1
        const nx = gx / len
        const ny = gy / len

        // Distance from rim normalized to [0, 1]
        const t = -sd / bezelWidth
        const mag = convexBezelSlope(t)

        // Convex lens pulls background rays toward interior along normal
        dx = -nx * mag
        dy = -ny * mag
      }

      const idx = (y * width + x) * 4
      data[idx] = Math.max(0, Math.min(255, Math.round(128 + dx * 127)))
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 127)))
      data[idx + 2] = 128
      data[idx + 3] = 255
    }
  }

  ctx.putImageData(imgData, 0, 0)
  let url = ''
  try {
    url = canvas.toDataURL('image/png')
  } catch {
    url = ''
  }
  cachedMaps[shape] = url
  return url
}

/**
 * Chromium supports SVG url(#id) inside CSS backdrop-filter; WebKit/Gecko do not yet.
 * Using Chromium detection avoids broken blank backdrops on Safari/Firefox while unlocking
 * real optical refraction + chromatic dispersion on Chrome/Edge/Arc/Brave.
 */
export function supportsBackdropSvgFilter(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent
  const isChromium = /Chrome|Chromium|Edg\//.test(ua) && !/OPR\//.test(ua)
  const supportsBackdrop =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('backdrop-filter', 'blur(2px)')
  return isChromium && supportsBackdrop
}
