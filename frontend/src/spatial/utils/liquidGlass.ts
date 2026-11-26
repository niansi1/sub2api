/**
 * Physically-Based Apple Liquid Glass Optical Refraction Engine
 *
 * Implements WWDC25 / iOS 26 / macOS Tahoe Liquid Glass optics on the web:
 * 1. Continuous C2 convex squircle bezel height profile h(t) = (1 - (1 - t)^4)^(1/4)
 * 2. Exact Snell's law refraction (n = 1.48 borosilicate glass) across the curved rim
 *    with exact zero distortion on the central reading plateau (sharp text legibility)
 * 3. Aspect-ratio compensated displacement vectors for `primitiveUnits="objectBoundingBox"`
 *    so wide pills, narrow chips, bento cards, and tall sheets all refract cleanly edge-to-edge
 * 4. Directional 3D Fresnel specular highlight map along the curved bevel normal
 * 5. Four aspect-matched lens geometries (`pill`, `chip`, `card`, `sheet`) for Chromium
 *    SVG `backdrop-filter: url(#lg-refract-...)` + rich Fresnel fallback on Safari/Firefox.
 */

export type LiquidGlassShape = 'pill' | 'chip' | 'card' | 'sheet'

export interface OpticalMapSpec {
  width: number
  height: number
  radiusRatio: number
  bezelWidth: number
  ior: number
}

export const OPTICAL_SHAPE_SPECS: Record<LiquidGlassShape, OpticalMapSpec> = {
  pill: { width: 384, height: 64, radiusRatio: 0.5, bezelWidth: 16, ior: 1.5 },
  chip: { width: 160, height: 52, radiusRatio: 0.5, bezelWidth: 14, ior: 1.5 },
  card: { width: 300, height: 210, radiusRatio: 0.16, bezelWidth: 22, ior: 1.48 },
  sheet: { width: 240, height: 300, radiusRatio: 0.14, bezelWidth: 24, ior: 1.46 }
}

const cachedDisplacementMaps: Partial<Record<LiquidGlassShape, string>> = {}
const cachedSpecularMaps: Partial<Record<LiquidGlassShape, string>> = {}

/**
 * Signed distance to a centered rounded rectangle of half-extents (bx, by) and radius r.
 * Negative inside, 0 on boundary, positive outside.
 */
export function roundedBoxSdf(px: number, py: number, bx: number, by: number, r: number): number {
  const safeR = Math.min(r, bx, by)
  const qx = Math.abs(px) - bx + safeR
  const qy = Math.abs(py) - by + safeR
  const ox = Math.max(qx, 0)
  const oy = Math.max(qy, 0)
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - safeR
}

/**
 * Convex squircle bezel surface height h(t) and slope dh/dt for normalized rim distance t in [0, 1].
 */
export function convexSquircleSurface(t: number): { height: number; slope: number } {
  if (t >= 1) return { height: 1, slope: 0 }
  const clamped = Math.max(0.002, Math.min(0.999, t))
  const inv = 1 - clamped
  const inner = Math.max(1e-6, 1 - Math.pow(inv, 4))
  const height = Math.pow(inner, 0.25)
  const slope = Math.pow(inv, 3) / Math.max(0.05, Math.pow(height, 3))
  return { height, slope }
}

/**
 * Exact Snell's law lateral ray displacement magnitude along inward normal.
 * Returns normalized magnitude in [0, 1]: smoothly tapers from 0 at the outermost
 * anti-aliased edge, peaks cleanly along the curved bevel, and reaches exact 0 on
 * the flat interior reading plateau so UI typography stays razor-sharp.
 */
export function computeSnellBezelDisplacement(t: number, ior = 1.48): number {
  if (t >= 1 || t <= 0) return 0
  const safeIor = Math.max(1.01, ior)
  const { height, slope } = convexSquircleSurface(t)
  const theta1 = Math.atan(slope)
  const sinTheta2 = Math.max(-0.999, Math.min(0.999, Math.sin(theta1) / safeIor))
  const theta2 = Math.asin(sinTheta2)
  const deflection = Math.max(0, theta1 - theta2)
  // Lateral ray offset through glass slab depth (base thickness 0.35 + bezel dome height)
  const rawShift = (height + 0.35) * Math.tan(deflection)
  // Smooth outer taper across outermost 14% of rim to prevent 1px boundary discontinuities
  const edgeFade = Math.min(1, t / 0.14)
  // Normalize physical shift to [0, 1]
  return Math.max(0, Math.min(1, rawShift * 1.45 * edgeFade))
}

/**
 * Aspect-ratio vector compensation for SVG `primitiveUnits="objectBoundingBox"`,
 * where `<feDisplacementMap>` multiplies X by bbox.width and Y by bbox.height.
 * Attenuating the longer axis keeps horizontal and vertical rim lensing physically balanced
 * across ultra-wide navbar pills, compact chips, bento cards, and tall sheets.
 */
export function computeAspectCompensation(width: number, height: number): {
  xScale: number
  yScale: number
} {
  const safeW = Math.max(1, width)
  const safeH = Math.max(1, height)
  return {
    xScale: safeW > safeH ? Math.max(0.22, (safeH / safeW) * 1.15) : 1,
    yScale: safeH > safeW ? Math.max(0.22, (safeW / safeH) * 1.15) : 1
  }
}

function createOffscreenCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
} | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  let ctx: CanvasRenderingContext2D | null = null
  try {
    ctx = canvas.getContext('2d')
  } catch {
    return null
  }
  if (!ctx) return null
  return { canvas, ctx }
}

/**
 * Generates a PNG data URL encoding the Snell's-law 2D optical displacement vector field:
 * - Red channel:   X displacement (128 = neutral)
 * - Green channel: Y displacement (128 = neutral)
 * - Blue channel:  128 (neutral)
 */
export function generateLiquidGlassMap(shape: LiquidGlassShape): string {
  if (cachedDisplacementMaps[shape]) {
    return cachedDisplacementMaps[shape] as string
  }

  const spec = OPTICAL_SHAPE_SPECS[shape]
  const surface = createOffscreenCanvas(spec.width, spec.height)
  if (!surface) return ''

  const { canvas, ctx } = surface
  const { width, height, radiusRatio, bezelWidth, ior } = spec
  const imgData = ctx.createImageData(width, height)
  const data = imgData.data

  const halfW = width * 0.5
  const halfH = height * 0.5
  const radius = Math.min(width, height) * radiusRatio
  const { xScale, yScale } = computeAspectCompensation(width, height)
  const eps = 0.75

  for (let y = 0; y < height; y++) {
    const py = y + 0.5 - halfH
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW
      const sd = roundedBoxSdf(px, py, halfW, halfH, radius)

      let dx = 0
      let dy = 0

      if (sd < 0 && sd > -bezelWidth) {
        const gx =
          roundedBoxSdf(px + eps, py, halfW, halfH, radius) -
          roundedBoxSdf(px - eps, py, halfW, halfH, radius)
        const gy =
          roundedBoxSdf(px, py + eps, halfW, halfH, radius) -
          roundedBoxSdf(px, py - eps, halfW, halfH, radius)
        const len = Math.hypot(gx, gy) || 1
        const nx = gx / len
        const ny = gy / len

        const t = -sd / bezelWidth
        const mag = computeSnellBezelDisplacement(t, ior)

        // Convex lens pulls background rays inward along negative outward normal
        dx = -nx * mag * xScale
        dy = -ny * mag * yScale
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
  cachedDisplacementMaps[shape] = url
  return url
}

/**
 * Generates a PNG data URL encoding directional 3D Fresnel specular highlights along the curved bevel:
 * - Warm-white studio key highlight along top-left bevel
 * - Subtle opposing bounce sheen along bottom-right bevel
 */
export function generateLiquidGlassSpecularMap(shape: LiquidGlassShape): string {
  if (cachedSpecularMaps[shape]) {
    return cachedSpecularMaps[shape] as string
  }

  const spec = OPTICAL_SHAPE_SPECS[shape]
  const surface = createOffscreenCanvas(spec.width, spec.height)
  if (!surface) return ''

  const { canvas, ctx } = surface
  const { width, height, radiusRatio, bezelWidth } = spec
  const imgData = ctx.createImageData(width, height)
  const data = imgData.data

  const halfW = width * 0.5
  const halfH = height * 0.5
  const radius = Math.min(width, height) * radiusRatio
  const eps = 0.75

  // Normalized studio light vectors
  const l1x = -0.62
  const l1y = -0.72
  const l1z = 0.31
  const l2x = 0.58
  const l2y = 0.75
  const l2z = 0.32

  for (let y = 0; y < height; y++) {
    const py = y + 0.5 - halfH
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW
      const sd = roundedBoxSdf(px, py, halfW, halfH, radius)
      const idx = (y * width + x) * 4

      if (sd < 0 && sd > -bezelWidth) {
        const gx =
          roundedBoxSdf(px + eps, py, halfW, halfH, radius) -
          roundedBoxSdf(px - eps, py, halfW, halfH, radius)
        const gy =
          roundedBoxSdf(px, py + eps, halfW, halfH, radius) -
          roundedBoxSdf(px, py - eps, halfW, halfH, radius)
        const len = Math.hypot(gx, gy) || 1
        const ox = gx / len
        const oy = gy / len

        const t = -sd / bezelWidth
        const { slope } = convexSquircleSurface(t)
        const tilt = Math.atan(slope)
        const sinTilt = Math.sin(tilt)
        const cosTilt = Math.cos(tilt)

        // 3D bevel surface normal
        const nx = ox * sinTilt
        const ny = oy * sinTilt
        const nz = cosTilt

        const dot1 = Math.max(0, nx * l1x + ny * l1y + nz * l1z)
        const dot2 = Math.max(0, nx * l2x + ny * l2y + nz * l2z)

        // Fresnel grazing boost near outer rim with smooth boundary anti-aliasing
        const edgeFade = Math.min(1, t / 0.1)
        const fresnel = Math.pow(1 - t, 2.2) * edgeFade
        const keySpec = Math.pow(dot1, 2.8) * fresnel
        const bounceSpec = Math.pow(dot2, 3.2) * fresnel * 0.45
        const alpha = Math.max(0, Math.min(1, keySpec * 0.82 + bounceSpec * 0.48))

        data[idx] = 255
        data[idx + 1] = 255
        data[idx + 2] = 255
        data[idx + 3] = Math.round(alpha * 255)
      } else {
        data[idx] = 0
        data[idx + 1] = 0
        data[idx + 2] = 0
        data[idx + 3] = 0
      }
    }
  }

  ctx.putImageData(imgData, 0, 0)
  let url = ''
  try {
    url = canvas.toDataURL('image/png')
  } catch {
    url = ''
  }
  cachedSpecularMaps[shape] = url
  return url
}

/**
 * Chromium supports SVG `url(#id)` inside CSS `backdrop-filter`; WebKit/Gecko do not yet.
 * Gating SVG filter activation avoids broken blank backdrops on Safari/Firefox while unlocking
 * real Snell's-law refraction + RGB chromatic dispersion on Chrome/Edge/Arc/Brave.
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

export function clearLiquidGlassCache(): void {
  for (const key of Object.keys(cachedDisplacementMaps) as LiquidGlassShape[]) {
    delete cachedDisplacementMaps[key]
  }
  for (const key of Object.keys(cachedSpecularMaps) as LiquidGlassShape[]) {
    delete cachedSpecularMaps[key]
  }
}
