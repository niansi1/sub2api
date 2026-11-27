<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none block h-full w-full select-none"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ColorThemeId } from '../composables/useColorTheme'

export type LidarSemanticClass = 'ground' | 'road' | 'building' | 'vegetation' | 'vehicle'
export type LidarColorMode = 'semantic' | 'elevation' | 'intensity'
export type LidarCanvasVariant = 'hero' | 'auth' | 'ambient' | 'viewport'

export interface LidarClassCounts {
  total: number
  ground: number
  road: number
  building: number
  vegetation: number
  vehicle: number
}

export interface LidarHoverProbe {
  cls: LidarSemanticClass
  x: number
  y: number
  z: number
  intensity: number
}

const props = withDefaults(
  defineProps<{
    variant?: LidarCanvasVariant
    activeClass?: LidarSemanticClass | 'all'
    colorMode?: LidarColorMode
    interactive?: boolean
    showBoxes?: boolean
  }>(),
  {
    variant: 'hero',
    activeClass: 'all',
    colorMode: 'semantic',
    interactive: true,
    showBoxes: true
  }
)

const emit = defineEmits<{
  (e: 'stats', counts: LidarClassCounts): void
  (e: 'probe', info: LidarHoverProbe | null): void
}>()

interface Point3D {
  x: number
  y: number
  z: number
  baseY: number
  cls: LidarSemanticClass
  intensity: number
  size: number
  phase: number
  vehicleIdx: number
  localX: number
  localZ: number
}

interface VehicleTrack {
  x: number
  dir: 1 | -1
  speed: number
  laneOffset: number
}

interface ProjectedPoint {
  sx: number
  sy: number
  depth: number
  scale: number
  cls: LidarSemanticClass
  yNorm: number
  intensity: number
  size: number
  worldX: number
  worldY: number
  worldZ: number
  distToWave: number
}

interface RGB {
  r: number
  g: number
  b: number
}

interface ThemeLidarPalette {
  darkClasses: Record<LidarSemanticClass, RGB>
  lightClasses: Record<LidarSemanticClass, RGB>
  darkElevation: RGB[]
  lightElevation: RGB[]
  beamDark: RGB
  beamLight: RGB
  vehBoxDark: string
  vehBoxLight: string
  bldBoxDark: string
  bldBoxLight: string
}

// 3 curated scientific point-cloud colormaps harmonized with Astral / Magma / Glacier themes
const THEME_PALETTES: Record<ColorThemeId, ThemeLidarPalette> = {
  // 星曜靛紫 · Astral Iris (Cobalt-Violet × Plasma Scientific Ramp)
  astral: {
    darkClasses: {
      ground: { r: 124, g: 138, b: 196 },
      road: { r: 176, g: 138, b: 255 },
      building: { r: 96, g: 185, b: 255 },
      vegetation: { r: 192, g: 118, b: 248 },
      vehicle: { r: 255, g: 162, b: 74 }
    },
    lightClasses: {
      ground: { r: 88, g: 94, b: 142 },
      road: { r: 124, g: 58, b: 237 },
      building: { r: 59, g: 108, b: 232 },
      vegetation: { r: 147, g: 51, b: 234 },
      vehicle: { r: 234, g: 88, b: 12 }
    },
    // Iconic Plasma Colormap (Royal Indigo -> Violet -> Coral Magenta -> Warm Gold)
    darkElevation: [
      { r: 79, g: 70, b: 229 },
      { r: 168, g: 85, b: 247 },
      { r: 244, g: 114, b: 182 },
      { r: 253, g: 186, b: 116 }
    ],
    lightElevation: [
      { r: 55, g: 48, b: 163 },
      { r: 126, g: 34, b: 206 },
      { r: 219, g: 39, b: 119 },
      { r: 234, g: 88, b: 12 }
    ],
    beamDark: { r: 165, g: 180, b: 252 },
    beamLight: { r: 79, g: 70, b: 229 },
    vehBoxDark: 'rgba(255, 162, 74, 0.5)',
    vehBoxLight: 'rgba(234, 88, 12, 0.45)',
    bldBoxDark: 'rgba(129, 140, 248, 0.44)',
    bldBoxLight: 'rgba(79, 70, 229, 0.36)'
  },

  // 熔岩琥珀 · Solar Magma (Thermal LiDAR Copper × Crimson × Champagne Gold)
  magma: {
    darkClasses: {
      ground: { r: 164, g: 132, b: 124 },
      road: { r: 244, g: 114, b: 140 },
      building: { r: 251, g: 158, b: 74 },
      vegetation: { r: 232, g: 121, b: 165 },
      vehicle: { r: 254, g: 224, b: 102 }
    },
    lightClasses: {
      ground: { r: 122, g: 96, b: 86 },
      road: { r: 215, g: 45, b: 85 },
      building: { r: 217, g: 92, b: 18 },
      vegetation: { r: 180, g: 62, b: 108 },
      vehicle: { r: 202, g: 138, b: 4 }
    },
    // Magma Colormap (Deep Burgundy -> Rose Crimson -> Solar Orange -> Pale Gold)
    darkElevation: [
      { r: 136, g: 36, b: 84 },
      { r: 225, g: 64, b: 96 },
      { r: 249, g: 115, b: 22 },
      { r: 254, g: 240, b: 138 }
    ],
    lightElevation: [
      { r: 112, g: 26, b: 64 },
      { r: 190, g: 24, b: 68 },
      { r: 217, g: 92, b: 18 },
      { r: 202, g: 138, b: 4 }
    ],
    beamDark: { r: 253, g: 186, b: 116 },
    beamLight: { r: 234, g: 88, b: 12 },
    vehBoxDark: 'rgba(254, 224, 102, 0.52)',
    vehBoxLight: 'rgba(202, 138, 4, 0.45)',
    bldBoxDark: 'rgba(251, 146, 60, 0.44)',
    bldBoxLight: 'rgba(234, 88, 12, 0.36)'
  },

  // 极光青岚 · Alpine Glacier (Apple Spatial Azure × Ice Cyan × Mint)
  glacier: {
    darkClasses: {
      ground: { r: 116, g: 158, b: 204 },
      road: { r: 96, g: 165, b: 250 },
      building: { r: 56, g: 206, b: 252 },
      vegetation: { r: 52, g: 218, b: 176 },
      vehicle: { r: 251, g: 191, b: 36 }
    },
    lightClasses: {
      ground: { r: 68, g: 102, b: 140 },
      road: { r: 37, g: 99, b: 235 },
      building: { r: 2, g: 132, b: 199 },
      vegetation: { r: 5, g: 150, b: 105 },
      vehicle: { r: 217, g: 119, b: 6 }
    },
    darkElevation: [
      { r: 37, g: 99, b: 235 },
      { r: 14, g: 165, b: 233 },
      { r: 52, g: 211, b: 153 },
      { r: 251, g: 191, b: 36 }
    ],
    lightElevation: [
      { r: 29, g: 78, b: 216 },
      { r: 2, g: 132, b: 199 },
      { r: 5, g: 150, b: 105 },
      { r: 217, g: 119, b: 6 }
    ],
    beamDark: { r: 125, g: 211, b: 252 },
    beamLight: { r: 2, g: 132, b: 199 },
    vehBoxDark: 'rgba(251, 191, 36, 0.46)',
    vehBoxLight: 'rgba(217, 119, 6, 0.4)',
    bldBoxDark: 'rgba(56, 189, 248, 0.42)',
    bldBoxLight: 'rgba(2, 132, 199, 0.34)'
  },

  // 流光翡翠 · Liquid Emerald (Aurora Mint × Sapphire Cyan × Optical Violet)
  prism: {
    darkClasses: {
      ground: { r: 94, g: 196, b: 184 },
      road: { r: 56, g: 189, b: 248 },
      building: { r: 52, g: 211, b: 153 },
      vegetation: { r: 167, g: 139, b: 250 },
      vehicle: { r: 251, g: 191, b: 36 }
    },
    lightClasses: {
      ground: { r: 42, g: 112, b: 108 },
      road: { r: 2, g: 132, b: 199 },
      building: { r: 5, g: 150, b: 105 },
      vegetation: { r: 109, g: 40, b: 217 },
      vehicle: { r: 217, g: 119, b: 6 }
    },
    darkElevation: [
      { r: 16, g: 185, b: 129 },
      { r: 56, g: 189, b: 248 },
      { r: 167, g: 139, b: 250 },
      { r: 251, g: 191, b: 36 }
    ],
    lightElevation: [
      { r: 4, g: 120, b: 87 },
      { r: 2, g: 132, b: 199 },
      { r: 109, g: 40, b: 217 },
      { r: 217, g: 119, b: 6 }
    ],
    beamDark: { r: 110, g: 231, b: 183 },
    beamLight: { r: 5, g: 150, b: 105 },
    vehBoxDark: 'rgba(251, 191, 36, 0.48)',
    vehBoxLight: 'rgba(217, 119, 6, 0.4)',
    bldBoxDark: 'rgba(52, 211, 153, 0.44)',
    bldBoxLight: 'rgba(5, 150, 105, 0.35)'
  }
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const isDark = ref(false)
const activeTheme = ref<ColorThemeId>('astral')

let ctx: CanvasRenderingContext2D | null = null
let rafId = 0
let resizeObserver: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null
let reducedMotion = false
let isPageVisible = true

let cssWidth = 0
let cssHeight = 0
let dpr = 1

let points: Point3D[] = []
let vehicles: VehicleTrack[] = []
let maxElevation = 0.88

let pointerActive = false
let pointerX = 0
let pointerY = 0
let targetNormX = 0
let targetNormY = 0
let smoothNormX = 0
let smoothNormY = 0

let startTime = 0
let lastTime = 0
let lastRenderAt = 0
let lastProbeEmitAt = 0
let lastProbeKey = ''

function createRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function terrainHeight(x: number, z: number): number {
  return (
    0.052 * Math.sin(1.25 * x + 0.4) * Math.cos(1.05 * z) +
    0.026 * Math.cos(2.1 * x - 1.4 * z) +
    0.015 * Math.sin(0.7 * z - 0.5)
  )
}

function roadCenterZ(x: number): number {
  return 0.22 * Math.sin(1.08 * x - 0.28) + 0.08
}

function roadSlope(x: number): number {
  return 0.22 * 1.08 * Math.cos(1.08 * x - 0.28)
}

interface BuildingFootprint {
  cx: number
  cz: number
  wx: number
  wz: number
  h: number
  pitched?: boolean
  stepped?: boolean
  focal?: boolean
}

const BUILDINGS: BuildingFootprint[] = [
  { cx: 0.72, cz: -0.44, wx: 0.36, wz: 0.3, h: 0.74, stepped: true, focal: true },
  { cx: 1.14, cz: -0.3, wx: 0.3, wz: 0.25, h: 0.54 },
  { cx: 0.3, cz: -0.66, wx: 0.36, wz: 0.24, h: 0.48, pitched: true },
  { cx: 0.96, cz: 0.64, wx: 0.34, wz: 0.26, h: 0.6, stepped: true },
  { cx: 0.46, cz: 0.78, wx: 0.28, wz: 0.22, h: 0.38, pitched: true },
  { cx: -0.84, cz: -0.56, wx: 0.36, wz: 0.28, h: 0.56, stepped: true, focal: true },
  { cx: -0.34, cz: -0.78, wx: 0.3, wz: 0.22, h: 0.42 },
  { cx: -1.16, cz: 0.54, wx: 0.34, wz: 0.28, h: 0.46, pitched: true },
  { cx: -0.52, cz: 0.82, wx: 0.3, wz: 0.24, h: 0.36 }
]

interface TreeCluster {
  cx: number
  cz: number
  radius: number
  height: number
}

const TREES: TreeCluster[] = [
  { cx: 0.14, cz: -0.26, radius: 0.14, height: 0.26 },
  { cx: 0.52, cz: -0.2, radius: 0.12, height: 0.22 },
  { cx: 1.24, cz: 0.04, radius: 0.15, height: 0.28 },
  { cx: 0.76, cz: 0.38, radius: 0.13, height: 0.24 },
  { cx: 0.12, cz: 0.62, radius: 0.16, height: 0.29 },
  { cx: -0.22, cz: 0.54, radius: 0.13, height: 0.22 },
  { cx: -0.68, cz: 0.48, radius: 0.15, height: 0.26 },
  { cx: -0.94, cz: 0.24, radius: 0.13, height: 0.23 },
  { cx: -0.52, cz: -0.26, radius: 0.14, height: 0.25 },
  { cx: -0.14, cz: -0.48, radius: 0.12, height: 0.21 },
  { cx: -1.18, cz: -0.32, radius: 0.16, height: 0.27 },
  { cx: -0.02, cz: -0.92, radius: 0.15, height: 0.26 },
  { cx: 1.32, cz: 0.54, radius: 0.14, height: 0.24 },
  { cx: -0.88, cz: 0.88, radius: 0.14, height: 0.23 }
]

function isInsideAnyBuilding(x: number, z: number, pad = 0.03): boolean {
  for (let i = 0; i < BUILDINGS.length; i++) {
    const b = BUILDINGS[i]
    if (
      Math.abs(x - b.cx) <= b.wx * 0.5 + pad &&
      Math.abs(z - b.cz) <= b.wz * 0.5 + pad
    ) {
      return true
    }
  }
  return false
}

function generatePointCloud(variant: LidarCanvasVariant): LidarClassCounts {
  const rng = createRng(variant === 'hero' ? 20261125 : variant === 'viewport' ? 20261126 : variant === 'auth' ? 88421 : 4099)
  const densityScale = variant === 'hero' ? 1.18 : variant === 'viewport' ? 0.95 : variant === 'auth' ? 0.78 : 0.4
  const generated: Point3D[] = []
  maxElevation = 0.88

  const counts: LidarClassCounts = {
    total: 0,
    ground: 0,
    road: 0,
    building: 0,
    vegetation: 0,
    vehicle: 0
  }

  const pushPoint = (
    x: number,
    y: number,
    z: number,
    cls: LidarSemanticClass,
    intensity: number,
    size: number,
    vehicleIdx = -1,
    localX = 0,
    localZ = 0
  ) => {
    generated.push({
      x,
      y,
      z,
      baseY: y,
      cls,
      intensity,
      size,
      phase: rng() * Math.PI * 2,
      vehicleIdx,
      localX,
      localZ
    })
    counts[cls]++
    counts.total++
    if (y > maxElevation) maxElevation = y
  }

  const groundRings = Math.round(30 * Math.sqrt(densityScale))
  const pointsPerLine = Math.round(36 * Math.sqrt(densityScale))
  const roadHalfWidth = 0.17

  for (let i = 0; i < groundRings; i++) {
    const zBase = -1.24 + (i / Math.max(1, groundRings - 1)) * 2.48
    for (let j = 0; j < pointsPerLine; j++) {
      const x = -1.68 + (j / Math.max(1, pointsPerLine - 1)) * 3.36 + (rng() - 0.5) * 0.03
      const z = zBase + Math.sin(x * 1.6 + i * 0.15) * 0.025 + (rng() - 0.5) * 0.018
      const dzRoad = Math.abs(z - roadCenterZ(x))
      if (dzRoad < roadHalfWidth + 0.015) continue
      if (isInsideAnyBuilding(x, z, 0.025)) continue

      const y = terrainHeight(x, z) + (rng() - 0.5) * 0.006
      const intensity = 0.35 + rng() * 0.28
      pushPoint(x, y, z, 'ground', intensity, 1.15 + rng() * 0.35)
    }
  }

  const roadSteps = Math.round(86 * densityScale)
  for (let i = 0; i < roadSteps; i++) {
    const x = -1.7 + (i / Math.max(1, roadSteps - 1)) * 3.4
    const cz = roadCenterZ(x)
    const yBase = terrainHeight(x, cz) + 0.008

    pushPoint(x, yBase + 0.014, cz - roadHalfWidth, 'road', 0.9, 1.38)
    pushPoint(x, yBase + 0.014, cz + roadHalfWidth, 'road', 0.9, 1.38)

    if (i % 5 < 3) {
      pushPoint(x, yBase + 0.005, cz, 'road', 0.98, 1.32)
    }

    const laneSamples = variant === 'ambient' ? 2 : 4
    for (let k = 0; k < laneSamples; k++) {
      const offset = (rng() * 2 - 1) * (roadHalfWidth - 0.018)
      pushPoint(
        x + (rng() - 0.5) * 0.024,
        yBase + (rng() - 0.5) * 0.004,
        cz + offset,
        'road',
        0.45 + rng() * 0.24,
        1.12 + rng() * 0.26
      )
    }
  }

  for (let bi = 0; bi < BUILDINGS.length; bi++) {
    const b = BUILDINGS[bi]
    const baseH = terrainHeight(b.cx, b.cz)
    const roofGridX = Math.max(4, Math.round(b.wx * 28 * Math.sqrt(densityScale)))
    const roofGridZ = Math.max(4, Math.round(b.wz * 28 * Math.sqrt(densityScale)))

    for (let ix = 0; ix <= roofGridX; ix++) {
      for (let iz = 0; iz <= roofGridZ; iz++) {
        const u = ix / roofGridX - 0.5
        const v = iz / roofGridZ - 0.5
        const isEdge = ix === 0 || ix === roofGridX || iz === 0 || iz === roofGridZ
        if (!isEdge && rng() > 0.72) continue

        const px = b.cx + u * b.wx + (rng() - 0.5) * 0.004
        const pz = b.cz + v * b.wz + (rng() - 0.5) * 0.004
        let py = baseH + b.h
        if (b.pitched) {
          py += (0.5 - Math.abs(v)) * 0.15
        } else if (b.stepped && Math.abs(u) < 0.26 && Math.abs(v) < 0.26) {
          py += 0.15
        }

        pushPoint(
          px,
          py,
          pz,
          'building',
          isEdge ? 0.96 : 0.64 + rng() * 0.24,
          isEdge ? 1.65 : 1.25 + rng() * 0.24
        )
      }
    }

    const wallLayers = Math.max(3, Math.round(b.h * 12 * Math.sqrt(densityScale)))
    for (let ly = 1; ly < wallLayers; ly++) {
      const py = baseH + (ly / wallLayers) * b.h
      const perimeterPts = Math.max(8, Math.round((b.wx + b.wz) * 28 * Math.sqrt(densityScale)))
      for (let p = 0; p < perimeterPts; p++) {
        const side = p % 4
        const t = rng() - 0.5
        let px = b.cx
        let pz = b.cz
        if (side === 0) {
          px = b.cx + t * b.wx
          pz = b.cz - b.wz * 0.5
        } else if (side === 1) {
          px = b.cx + t * b.wx
          pz = b.cz + b.wz * 0.5
        } else if (side === 2) {
          px = b.cx - b.wx * 0.5
          pz = b.cz + t * b.wz
        } else {
          px = b.cx + b.wx * 0.5
          pz = b.cz + t * b.wz
        }
        pushPoint(px, py, pz, 'building', 0.58 + rng() * 0.26, 1.22 + rng() * 0.24)
      }
    }
  }

  for (let ti = 0; ti < TREES.length; ti++) {
    const tree = TREES[ti]
    const baseH = terrainHeight(tree.cx, tree.cz)
    const canopyPts = Math.max(10, Math.round(35 * densityScale))

    const trunkPts = Math.max(2, Math.round(4 * densityScale))
    for (let k = 0; k < trunkPts; k++) {
      pushPoint(
        tree.cx + (rng() - 0.5) * 0.012,
        baseH + (k / trunkPts) * tree.height * 0.55,
        tree.cz + (rng() - 0.5) * 0.012,
        'vegetation',
        0.44,
        1.2
      )
    }

    for (let k = 0; k < canopyPts; k++) {
      const theta = rng() * Math.PI * 2
      const phi = Math.acos(2 * rng() - 1)
      const rFactor = 0.45 + Math.pow(rng(), 0.45) * 0.55
      const r = tree.radius * rFactor
      const px = tree.cx + r * Math.sin(phi) * Math.cos(theta)
      const pz = tree.cz + r * Math.sin(phi) * Math.sin(theta)
      const py = baseH + tree.height * 0.65 + r * 0.82 * Math.cos(phi)
      pushPoint(
        px,
        Math.max(baseH + 0.03, py),
        pz,
        'vegetation',
        0.52 + rng() * 0.36,
        1.32 + rng() * 0.45
      )
    }
  }

  vehicles =
    variant === 'ambient'
      ? [
          { x: -0.8, dir: 1, speed: 0.09, laneOffset: -0.07 },
          { x: 0.7, dir: -1, speed: 0.08, laneOffset: 0.07 }
        ]
      : [
          { x: -1.15, dir: 1, speed: 0.145, laneOffset: -0.07 },
          { x: 0.22, dir: 1, speed: 0.12, laneOffset: -0.07 },
          { x: 0.96, dir: -1, speed: 0.135, laneOffset: 0.07 },
          { x: -0.36, dir: -1, speed: 0.11, laneOffset: 0.07 }
        ]

  const ptsPerVehicle = variant === 'hero' ? 34 : variant === 'viewport' ? 26 : variant === 'auth' ? 22 : 14
  for (let vi = 0; vi < vehicles.length; vi++) {
    const v = vehicles[vi]
    for (let k = 0; k < ptsPerVehicle; k++) {
      const lx = (rng() - 0.5) * 0.15
      const lz = (rng() - 0.5) * 0.066
      const isCabin = Math.abs(lx) < 0.038
      const ly = isCabin ? 0.052 + rng() * 0.036 : 0.02 + rng() * 0.032
      pushPoint(
        v.x + lx,
        ly,
        roadCenterZ(v.x) + v.laneOffset + lz,
        'vehicle',
        0.95,
        1.62 + rng() * 0.35,
        vi,
        lx,
        lz
      )
    }
  }

  points = generated
  return counts
}

function getElevationColor(normY: number, stops: RGB[]): RGB {
  const t = Math.max(0, Math.min(1, normY))
  const scaled = t * (stops.length - 1)
  const idx = Math.min(stops.length - 2, Math.floor(scaled))
  const frac = scaled - idx
  const a = stops[idx]
  const b = stops[idx + 1]
  return {
    r: Math.round(a.r + (b.r - a.r) * frac),
    g: Math.round(a.g + (b.g - a.g) * frac),
    b: Math.round(a.b + (b.b - a.b) * frac)
  }
}

function getIntensityColor(intensity: number, dark: boolean, beam: RGB): RGB {
  const t = Math.max(0, Math.min(1, intensity))
  if (dark) {
    return {
      r: Math.round(88 + t * (beam.r * 0.45 + 95)),
      g: Math.round(92 + t * (beam.g * 0.45 + 95)),
      b: Math.round(115 + t * (beam.b * 0.45 + 80))
    }
  }
  return {
    r: Math.round(125 - t * 88),
    g: Math.round(122 - t * 82),
    b: Math.round(145 - t * 72)
  }
}

function syncTheme() {
  if (typeof document === 'undefined') return
  isDark.value = document.documentElement.classList.contains('dark')
  const dt = document.documentElement.dataset.colorTheme as ColorThemeId | undefined
  activeTheme.value = dt && dt in THEME_PALETTES ? dt : 'astral'
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  dpr = Math.min(window.devicePixelRatio || 1, 2)
  cssWidth = rect.width
  cssHeight = rect.height

  canvas.width = Math.round(cssWidth * dpr)
  canvas.height = Math.round(cssHeight * dpr)
  try {
    ctx = canvas.getContext('2d')
  } catch {
    ctx = null
  }
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

function projectWorld(
  wx: number,
  wy: number,
  wz: number,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  fov: number,
  camDist: number,
  centerX: number,
  centerY: number
): { sx: number; sy: number; depth: number; scale: number } | null {
  const rx = wx * cosY - wz * sinY
  const rz = wx * sinY + wz * cosY
  const ry = wy * cosP - rz * sinP
  const rz2 = wy * sinP + rz * cosP

  const depth = camDist + rz2
  if (depth < 0.4) return null

  const scale = fov / depth
  return {
    sx: centerX + rx * scale,
    sy: centerY - ry * scale,
    depth,
    scale
  }
}

function drawOrientedBox3D(
  c: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  cz: number,
  hx: number,
  hy: number,
  hz: number,
  yawAngle: number,
  color: string,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  fov: number,
  camDist: number,
  centerX: number,
  centerY: number
) {
  const ca = Math.cos(yawAngle)
  const sa = Math.sin(yawAngle)
  const cornersLocal: Array<[number, number, number]> = [
    [-hx, 0, -hz],
    [hx, 0, -hz],
    [hx, 0, hz],
    [-hx, 0, hz],
    [-hx, hy, -hz],
    [hx, hy, -hz],
    [hx, hy, hz],
    [-hx, hy, hz]
  ]

  const screen: Array<{ sx: number; sy: number } | null> = []
  for (let i = 0; i < 8; i++) {
    const [lx, ly, lz] = cornersLocal[i]
    const wx = cx + lx * ca - lz * sa
    const wz = cz + lx * sa + lz * ca
    const wy = baseY + ly
    const p = projectWorld(wx, wy, wz, cosY, sinY, cosP, sinP, fov, camDist, centerX, centerY)
    screen.push(p ? { sx: p.sx, sy: p.sy } : null)
  }

  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7]
  ]

  c.save()
  c.strokeStyle = color
  c.lineWidth = 1.05
  c.beginPath()
  for (let e = 0; e < edges.length; e++) {
    const a = screen[edges[e][0]]
    const b = screen[edges[e][1]]
    if (!a || !b) continue
    c.moveTo(a.sx, a.sy)
    c.lineTo(b.sx, b.sy)
  }
  c.stroke()
  c.restore()
}

function drawGroundReticle(
  c: CanvasRenderingContext2D,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  fov: number,
  camDist: number,
  centerX: number,
  centerY: number,
  waveX: number,
  dark: boolean,
  beam: RGB
) {
  const ringOpacity = props.variant === 'ambient' ? 0.055 : dark ? 0.12 : 0.12
  c.save()
  c.lineWidth = 1

  const radii = [0.52, 1.04, 1.56]
  for (let ri = 0; ri < radii.length; ri++) {
    const r = radii[ri]
    c.beginPath()
    const segments = 64
    for (let s = 0; s <= segments; s++) {
      const ang = (s / segments) * Math.PI * 2
      const gx = Math.cos(ang) * r
      const gz = Math.sin(ang) * r
      const gy = terrainHeight(gx, gz) - 0.005
      const p = projectWorld(gx, gy, gz, cosY, sinY, cosP, sinP, fov, camDist, centerX, centerY)
      if (!p) continue
      if (s === 0) c.moveTo(p.sx, p.sy)
      else c.lineTo(p.sx, p.sy)
    }
    c.strokeStyle = `rgba(${beam.r}, ${beam.g}, ${beam.b}, ${ringOpacity})`
    c.stroke()
  }

  if (props.variant !== 'ambient') {
    c.strokeStyle = `rgba(${beam.r}, ${beam.g}, ${beam.b}, 0.24)`
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2
      const gx = Math.cos(ang) * 1.56
      const gz = Math.sin(ang) * 1.56
      const p = projectWorld(
        gx,
        terrainHeight(gx, gz),
        gz,
        cosY,
        sinY,
        cosP,
        sinP,
        fov,
        camDist,
        centerX,
        centerY
      )
      if (!p) continue
      c.beginPath()
      c.moveTo(p.sx - 4.5, p.sy)
      c.lineTo(p.sx + 4.5, p.sy)
      c.moveTo(p.sx, p.sy - 4.5)
      c.lineTo(p.sx, p.sy + 4.5)
      c.stroke()
    }
  }

  if (props.variant !== 'ambient' && !reducedMotion && waveX > -1.75 && waveX < 1.75) {
    const steps = 42
    const waveScreenPts: Array<{ sx: number; sy: number }> = []
    c.beginPath()
    for (let i = 0; i <= steps; i++) {
      const gz = -1.24 + (i / steps) * 2.48
      const gx = waveX + Math.sin(gz * 1.4) * 0.035
      const gy = terrainHeight(gx, gz) + 0.008
      const p = projectWorld(gx, gy, gz, cosY, sinY, cosP, sinP, fov, camDist, centerX, centerY)
      if (!p) continue
      waveScreenPts.push({ sx: p.sx, sy: p.sy })
      if (waveScreenPts.length === 1) c.moveTo(p.sx, p.sy)
      else c.lineTo(p.sx, p.sy)
    }
    c.strokeStyle = `rgba(${beam.r}, ${beam.g}, ${beam.b}, ${dark ? 0.45 : 0.36})`
    c.lineWidth = 1.6
    c.stroke()

    const sensorOrigin = projectWorld(
      waveX * 0.65,
      1.42,
      -0.18,
      cosY,
      sinY,
      cosP,
      sinP,
      fov,
      camDist,
      centerX,
      centerY
    )
    if (sensorOrigin && waveScreenPts.length > 6) {
      const rayIndices = [
        3,
        Math.floor(waveScreenPts.length * 0.33),
        Math.floor(waveScreenPts.length * 0.66),
        waveScreenPts.length - 4
      ]
      for (let ri = 0; ri < rayIndices.length; ri++) {
        const target = waveScreenPts[rayIndices[ri]]
        const grad = c.createLinearGradient(sensorOrigin.sx, sensorOrigin.sy, target.sx, target.sy)
        grad.addColorStop(0, `rgba(${beam.r}, ${beam.g}, ${beam.b}, 0)`)
        grad.addColorStop(0.55, `rgba(${beam.r}, ${beam.g}, ${beam.b}, ${dark ? 0.07 : 0.055})`)
        grad.addColorStop(1, `rgba(${beam.r}, ${beam.g}, ${beam.b}, ${dark ? 0.22 : 0.18})`)
        c.beginPath()
        c.moveTo(sensorOrigin.sx, sensorOrigin.sy)
        c.lineTo(target.sx, target.sy)
        c.strokeStyle = grad
        c.lineWidth = 1
        c.stroke()
      }
    }
  }

  c.restore()
}

function emitProbeThrottled(now: number, info: LidarHoverProbe | null) {
  const key = info
    ? `${info.cls}:${info.x.toFixed(1)}:${info.y.toFixed(1)}:${info.z.toFixed(1)}`
    : 'none'
  if (key === lastProbeKey) return
  if (info !== null && now - lastProbeEmitAt < 80) return
  lastProbeKey = key
  lastProbeEmitAt = now
  emit('probe', info)
}

function renderFrame(now: number) {
  if (!ctx || cssWidth <= 0 || cssHeight <= 0) return

  if (!startTime) startTime = now
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016
  lastTime = now
  const elapsed = (now - startTime) / 1000

  const dark = isDark.value
  const palette = THEME_PALETTES[activeTheme.value]
  const beam = dark ? palette.beamDark : palette.beamLight
  const classPalette = dark ? palette.darkClasses : palette.lightClasses
  const elevStops = dark ? palette.darkElevation : palette.lightElevation
  const c = ctx

  smoothNormX += (targetNormX - smoothNormX) * 0.045
  smoothNormY += (targetNormY - smoothNormY) * 0.045

  c.clearRect(0, 0, cssWidth, cssHeight)

  const baseYaw =
    props.variant === 'hero'
      ? -0.34 + Math.sin(elapsed * 0.13) * 0.12 + smoothNormX * 0.17
      : props.variant === 'viewport'
        ? -0.38 + Math.sin(elapsed * 0.16) * 0.16 + smoothNormX * 0.22
        : props.variant === 'auth'
        ? -0.22 + elapsed * 0.045 + smoothNormX * 0.12
        : -0.28 + Math.sin(elapsed * 0.055) * 0.08
  const basePitch =
    props.variant === 'hero'
      ? 0.55 + smoothNormY * 0.075
      : props.variant === 'viewport'
        ? 0.52 + smoothNormY * 0.09
        : props.variant === 'auth'
        ? 0.52 + smoothNormY * 0.05
        : 0.62

  const cosY = Math.cos(baseYaw)
  const sinY = Math.sin(baseYaw)
  const cosP = Math.cos(basePitch)
  const sinP = Math.sin(basePitch)

  const minDim = Math.min(cssWidth, cssHeight)
  const fov =
    props.variant === 'viewport'
      ? Math.max(210, minDim * 1.28)
      : Math.max(560, minDim * (props.variant === 'hero' ? 1.24 : 1.08))
  const camDist =
    props.variant === 'viewport'
      ? 2.52
      : props.variant === 'hero'
        ? 2.75
        : props.variant === 'auth'
          ? 3.0
          : 3.18

  const centerX =
    props.variant === 'hero' && cssWidth >= 1024 ? cssWidth * 0.55 : cssWidth * 0.5
  const centerY =
    props.variant === 'viewport'
      ? cssHeight * 0.62
      : props.variant === 'hero'
        ? cssHeight * 0.57
        : cssHeight * 0.56

  const sweepCycle = 9.0
  const sweepProgress = reducedMotion ? 0.62 : (elapsed % sweepCycle) / sweepCycle
  const waveX = -1.95 + sweepProgress * 3.9
  const waveBand = 0.26

  if (!reducedMotion) {
    for (let vi = 0; vi < vehicles.length; vi++) {
      const v = vehicles[vi]
      v.x += v.dir * v.speed * dt
      if (v.x > 1.7) v.x = -1.7
      if (v.x < -1.7) v.x = 1.7
    }
  }

  drawGroundReticle(c, cosY, sinY, cosP, sinP, fov, camDist, centerX, centerY, waveX, dark, beam)

  const activeFilter = props.activeClass
  if (props.showBoxes && props.variant !== 'ambient') {
    if (activeFilter === 'all' || activeFilter === 'vehicle') {
      const vehBoxColor = dark ? palette.vehBoxDark : palette.vehBoxLight
      for (let vi = 0; vi < vehicles.length; vi++) {
        const v = vehicles[vi]
        const cz = roadCenterZ(v.x) + v.laneOffset
        const baseY = terrainHeight(v.x, cz) + 0.01
        const angle = Math.atan(roadSlope(v.x))
        drawOrientedBox3D(
          c,
          v.x,
          baseY,
          cz,
          0.088,
          0.092,
          0.044,
          angle,
          vehBoxColor,
          cosY,
          sinY,
          cosP,
          sinP,
          fov,
          camDist,
          centerX,
          centerY
        )
      }
    }

    if (activeFilter === 'building') {
      const bldBoxColor = dark ? palette.bldBoxDark : palette.bldBoxLight
      for (let bi = 0; bi < BUILDINGS.length; bi++) {
        const b = BUILDINGS[bi]
        if (!b.focal) continue
        drawOrientedBox3D(
          c,
          b.cx,
          terrainHeight(b.cx, b.cz),
          b.cz,
          b.wx * 0.53,
          b.h + (b.stepped ? 0.16 : 0.02),
          b.wz * 0.53,
          0,
          bldBoxColor,
          cosY,
          sinY,
          cosP,
          sinP,
          fov,
          camDist,
          centerX,
          centerY
        )
      }
    }
  }

  const projected: ProjectedPoint[] = []
  const variantAlphaScale =
    props.variant === 'hero' || props.variant === 'viewport' ? 1.0 : props.variant === 'auth' ? 0.8 : 0.36

  for (let i = 0; i < points.length; i++) {
    const pt = points[i]
    let wx = pt.x
    let wy = pt.baseY
    let wz = pt.z

    if (pt.vehicleIdx >= 0) {
      const v = vehicles[pt.vehicleIdx]
      const slope = roadSlope(v.x)
      const angle = Math.atan(slope)
      const ca = Math.cos(angle)
      const sa = Math.sin(angle)
      wx = v.x + pt.localX * ca - pt.localZ * sa
      wz = roadCenterZ(v.x) + v.laneOffset + pt.localX * sa + pt.localZ * ca
      wy = terrainHeight(wx, wz) + pt.baseY
    } else if (pt.cls === 'vegetation' && !reducedMotion) {
      wx += Math.sin(elapsed * 1.15 + pt.phase) * 0.005
      wy += Math.cos(elapsed * 0.9 + pt.phase) * 0.003
    }

    const p = projectWorld(wx, wy, wz, cosY, sinY, cosP, sinP, fov, camDist, centerX, centerY)
    if (!p) continue
    if (p.sx < -24 || p.sx > cssWidth + 24 || p.sy < -24 || p.sy > cssHeight + 24) continue

    projected.push({
      sx: p.sx,
      sy: p.sy,
      depth: p.depth,
      scale: p.scale,
      cls: pt.cls,
      yNorm: Math.min(1, Math.max(0, (wy + 0.06) / (maxElevation + 0.06))),
      intensity: pt.intensity,
      size: pt.size,
      worldX: wx,
      worldY: wy,
      worldZ: wz,
      distToWave: Math.abs(wx - waveX)
    })
  }

  projected.sort((a, b) => b.depth - a.depth)

  const probeRadius = props.variant === 'hero' ? 120 : props.variant === 'viewport' ? 68 : 90
  const probeRadiusSq = probeRadius * probeRadius
  const neighbors: Array<{ pt: ProjectedPoint; distSq: number }> = []
  const enableProbe =
    props.interactive && pointerActive && props.variant !== 'ambient' && !reducedMotion

  const mode = props.colorMode

  for (let i = 0; i < projected.length; i++) {
    const p = projected[i]
    const isMatchedClass = activeFilter === 'all' || activeFilter === p.cls
    const depthAlpha = Math.max(0.22, Math.min(1, 1.42 - p.depth * 0.26))
    const wavePulse =
      !reducedMotion && p.distToWave < waveBand
        ? Math.pow(1 - p.distToWave / waveBand, 2)
        : 0

    let rgb: RGB
    if (mode === 'elevation') {
      rgb = getElevationColor(p.yNorm, elevStops)
    } else if (mode === 'intensity') {
      rgb = getIntensityColor(p.intensity, dark, beam)
    } else {
      rgb = classPalette[p.cls]
    }

    const r = Math.round(rgb.r + (dark ? 248 - rgb.r : beam.r - rgb.r) * wavePulse * 0.65)
    const g = Math.round(rgb.g + (dark ? 245 - rgb.g : beam.g - rgb.g) * wavePulse * 0.65)
    const b = Math.round(rgb.b + (dark ? 255 - rgb.b : beam.b - rgb.b) * wavePulse * 0.65)

    let centerMask = 1
    if (props.variant === 'auth') {
      const dxC = (p.sx - cssWidth * 0.5) / (cssWidth * 0.26)
      const dyC = (p.sy - cssHeight * 0.5) / (cssHeight * 0.32)
      const rC = Math.sqrt(dxC * dxC + dyC * dyC)
      centerMask = Math.min(1, Math.max(0.35, (rC - 0.3) * 0.9))
    }

    const baseAlpha = isMatchedClass
      ? (dark ? 0.88 : 0.78) * depthAlpha * variantAlphaScale * centerMask
      : (dark ? 0.1 : 0.08) * depthAlpha * variantAlphaScale * centerMask
    const alpha = Math.min(0.99, baseAlpha + wavePulse * (isMatchedClass ? 0.38 : 0.1))

    const perspectiveRadius = Math.max(0.85, (p.size * p.scale) / 265)
    const radius = perspectiveRadius * (1 + wavePulse * 0.55) * (isMatchedClass ? 1 : 0.75)

    if ((wavePulse > 0.3 || (p.cls === 'vehicle' && dark)) && isMatchedClass && props.variant !== 'ambient') {
      c.beginPath()
      c.arc(p.sx, p.sy, radius * 2.7, 0, Math.PI * 2)
      c.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.24).toFixed(3)})`
      c.fill()
    }

    c.beginPath()
    c.arc(p.sx, p.sy, radius, 0, Math.PI * 2)
    c.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
    c.fill()

    if (enableProbe && isMatchedClass) {
      const dx = p.sx - pointerX
      const dy = p.sy - pointerY
      const distSq = dx * dx + dy * dy
      if (distSq < probeRadiusSq) {
        neighbors.push({ pt: p, distSq })
      }
    }
  }

  if (enableProbe && neighbors.length > 0) {
    neighbors.sort((a, b) => a.distSq - b.distSq)
    const kNearest = neighbors.slice(0, 10)
    const nearest = kNearest[0].pt
    const probeRgb = classPalette[nearest.cls]

    emitProbeThrottled(now, {
      cls: nearest.cls,
      x: nearest.worldX * 25,
      y: nearest.worldZ * 25,
      z: Math.max(0, (nearest.worldY + 0.04) * 28),
      intensity: nearest.intensity
    })

    c.save()

    c.beginPath()
    c.setLineDash([3, 5])
    c.arc(pointerX, pointerY, probeRadius * 0.52, 0, Math.PI * 2)
    c.strokeStyle = `rgba(${probeRgb.r}, ${probeRgb.g}, ${probeRgb.b}, 0.28)`
    c.lineWidth = 1
    c.stroke()
    c.setLineDash([])

    for (let i = 1; i < kNearest.length; i++) {
      const nb = kNearest[i].pt
      const falloff = 1 - Math.sqrt(kNearest[i].distSq) / probeRadius
      c.beginPath()
      c.moveTo(nearest.sx, nearest.sy)
      c.lineTo(nb.sx, nb.sy)
      c.strokeStyle = `rgba(${probeRgb.r}, ${probeRgb.g}, ${probeRgb.b}, ${(falloff * 0.42).toFixed(3)})`
      c.lineWidth = 0.85
      c.stroke()
    }

    c.beginPath()
    c.arc(nearest.sx, nearest.sy, 6, 0, Math.PI * 2)
    c.strokeStyle = `rgba(${probeRgb.r}, ${probeRgb.g}, ${probeRgb.b}, 0.92)`
    c.lineWidth = 1.3
    c.stroke()

    c.beginPath()
    c.arc(nearest.sx, nearest.sy, 2.3, 0, Math.PI * 2)
    c.fillStyle = dark ? '#ffffff' : `rgb(${probeRgb.r}, ${probeRgb.g}, ${probeRgb.b})`
    c.fill()

    c.restore()
  } else if (enableProbe) {
    emitProbeThrottled(now, null)
  }
}

function loop(now: number) {
  if (!isPageVisible) return
  const minFrameMs = props.variant === 'ambient' ? 42 : 0
  if (minFrameMs === 0 || now - lastRenderAt >= minFrameMs) {
    lastRenderAt = now
    renderFrame(now)
  }
  if (!reducedMotion && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    rafId = window.requestAnimationFrame(loop)
  }
}

function startLoop() {
  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(rafId)
  }
  if (!isPageVisible) return
  if (reducedMotion) {
    renderFrame(typeof performance !== 'undefined' ? performance.now() : 0)
  } else if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    rafId = window.requestAnimationFrame(loop)
  }
}

function handlePointerMove(e: PointerEvent) {
  const canvas = canvasRef.value
  if (!canvas || !props.interactive) return
  const rect = canvas.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
    pointerActive = true
    pointerX = x
    pointerY = y
    targetNormX = (x / Math.max(1, rect.width)) * 2 - 1
    targetNormY = (y / Math.max(1, rect.height)) * 2 - 1
  } else {
    pointerActive = false
    emitProbeThrottled(typeof performance !== 'undefined' ? performance.now() : 0, null)
  }
}

function handlePointerLeave() {
  pointerActive = false
  targetNormX = 0
  targetNormY = 0
  emitProbeThrottled(typeof performance !== 'undefined' ? performance.now() : 0, null)
}

function handleVisibilityChange() {
  if (typeof document === 'undefined') return
  isPageVisible = document.visibilityState === 'visible'
  if (isPageVisible) {
    lastTime = 0
    startLoop()
  } else if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(rafId)
  }
}

function handleReducedMotionChange(e: MediaQueryListEvent) {
  reducedMotion = e.matches
  startLoop()
}

watch(
  () => props.variant,
  (variant) => {
    const counts = generatePointCloud(variant)
    emit('stats', counts)
    if (reducedMotion) {
      renderFrame(typeof performance !== 'undefined' ? performance.now() : 0)
    }
  }
)

watch([() => props.activeClass, () => props.colorMode, () => props.showBoxes, isDark, activeTheme], () => {
  if (reducedMotion) {
    renderFrame(typeof performance !== 'undefined' ? performance.now() : 0)
  }
})

onMounted(() => {
  syncTheme()

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion = Boolean(reducedMotionQuery?.matches)
    reducedMotionQuery?.addEventListener?.('change', handleReducedMotionChange)
  }

  const counts = generatePointCloud(props.variant)
  emit('stats', counts)

  resizeCanvas()

  if (typeof ResizeObserver !== 'undefined' && canvasRef.value) {
    resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
      if (reducedMotion) {
        renderFrame(typeof performance !== 'undefined' ? performance.now() : 0)
      }
    })
    resizeObserver.observe(canvasRef.value)
  }

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    themeObserver = new MutationObserver(() => {
      syncTheme()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-color-theme']
    })
  }

  if (props.interactive && typeof window !== 'undefined') {
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true })
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange)
  }

  startLoop()
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(rafId)
  }
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  reducedMotionQuery?.removeEventListener?.('change', handleReducedMotionChange)
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerleave', handlePointerLeave)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})
</script>
