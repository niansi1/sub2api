<template>
  <!-- Global SVG Optical Refraction, 3-Pass Chromatic Dispersion & Fresnel Specular Filters -->
  <svg
    v-if="enabled && !liteMode"
    class="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden opacity-0"
    aria-hidden="true"
  >
    <defs>
      <filter
        v-for="shape in shapes"
        :key="shape"
        :id="`lg-refract-${shape}`"
        color-interpolation-filters="sRGB"
        primitiveUnits="objectBoundingBox"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
      >
        <!-- 1. Isotropic pre-lens backdrop softening with edgeMode="duplicate" (zero border bleed) -->
        <feGaussianBlur
          in="SourceGraphic"
          :stdDeviation="filterParams[shape].preBlur"
          edgeMode="duplicate"
          result="softBg"
        />

        <!-- 2. Snell's-law 2D displacement map scaled cleanly to 100% of filtered element bbox -->
        <feImage
          v-if="maps[shape]"
          :href="maps[shape]"
          result="dispMap"
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="1"
          height="1"
        />

        <!-- 3. 3-pass RGB chromatic dispersion refraction (zero interior shift, curved bezel dispersion) -->
        <feDisplacementMap
          in="softBg"
          in2="dispMap"
          :scale="filterParams[shape].scaleR"
          xChannelSelector="R"
          yChannelSelector="G"
          result="dispR"
        />
        <feColorMatrix
          in="dispR"
          type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
          result="red"
        />

        <feDisplacementMap
          in="softBg"
          in2="dispMap"
          :scale="filterParams[shape].scaleG"
          xChannelSelector="R"
          yChannelSelector="G"
          result="dispG"
        />
        <feColorMatrix
          in="dispG"
          type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
          result="green"
        />

        <feDisplacementMap
          in="softBg"
          in2="dispMap"
          :scale="filterParams[shape].scaleB"
          xChannelSelector="R"
          yChannelSelector="G"
          result="dispB"
        />
        <feColorMatrix
          in="dispB"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
          result="blue"
        />

        <feBlend in="red" in2="green" mode="screen" result="rg" />
        <feBlend in="rg" in2="blue" mode="screen" result="rgb" />

        <!-- 4. Directional 3D Fresnel specular bevel highlight -->
        <feImage
          v-if="specMaps[shape]"
          :href="specMaps[shape]"
          result="specMap"
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="1"
          height="1"
        />
        <feComponentTransfer in="specMap" result="specScaled">
          <feFuncA type="linear" :slope="filterParams[shape].specularSlope" />
        </feComponentTransfer>
        <feBlend in="specScaled" in2="rgb" mode="screen" />
      </filter>
    </defs>
  </svg>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  generateLiquidGlassMap,
  generateLiquidGlassSpecularMap,
  supportsBackdropSvgFilter,
  type LiquidGlassShape
} from '../utils/liquidGlass'
import { useGlassMaterial, type GlassMaterialMode } from '../composables/useGlassMaterial'
import { usePerformanceMode } from '../composables/usePerformanceMode'

const shapes: LiquidGlassShape[] = ['pill', 'chip', 'card', 'sheet']
const { glassMaterial } = useGlassMaterial()
const { liteMode } = usePerformanceMode()

const enabled = ref(false)
let initialized = false
const maps = reactive<Record<LiquidGlassShape, string>>({
  pill: '',
  chip: '',
  card: '',
  sheet: ''
})
const specMaps = reactive<Record<LiquidGlassShape, string>>({
  pill: '',
  chip: '',
  card: '',
  sheet: ''
})

interface ShapeOptics {
  /** Isotropic `sx sy` blur radii in objectBoundingBox units */
  preBlur: string
  /** R/G/B displacement scales in objectBoundingBox units */
  scaleR: number
  scaleG: number
  scaleB: number
  specularSlope: number
}

const MODE_PRESETS: Record<GlassMaterialMode, Record<LiquidGlassShape, ShapeOptics>> = {
  clear: {
    pill: { preBlur: '0.0022 0.024', scaleR: 0.145, scaleG: 0.125, scaleB: 0.105, specularSlope: 0.52 },
    chip: { preBlur: '0.005 0.022', scaleR: 0.135, scaleG: 0.115, scaleB: 0.095, specularSlope: 0.5 },
    card: { preBlur: '0.005 0.009', scaleR: 0.09, scaleG: 0.078, scaleB: 0.065, specularSlope: 0.42 },
    sheet: { preBlur: '0.006 0.007', scaleR: 0.082, scaleG: 0.07, scaleB: 0.058, specularSlope: 0.38 }
  },
  regular: {
    pill: { preBlur: '0.006 0.058', scaleR: 0.095, scaleG: 0.086, scaleB: 0.076, specularSlope: 0.34 },
    chip: { preBlur: '0.014 0.052', scaleR: 0.09, scaleG: 0.08, scaleB: 0.07, specularSlope: 0.32 },
    card: { preBlur: '0.013 0.022', scaleR: 0.062, scaleG: 0.055, scaleB: 0.048, specularSlope: 0.28 },
    sheet: { preBlur: '0.015 0.018', scaleR: 0.056, scaleG: 0.05, scaleB: 0.044, specularSlope: 0.25 }
  },
  prism: {
    pill: { preBlur: '0.0016 0.016', scaleR: 0.195, scaleG: 0.132, scaleB: 0.07, specularSlope: 0.62 },
    chip: { preBlur: '0.0036 0.015', scaleR: 0.18, scaleG: 0.122, scaleB: 0.064, specularSlope: 0.6 },
    card: { preBlur: '0.003 0.0052', scaleR: 0.14, scaleG: 0.092, scaleB: 0.046, specularSlope: 0.56 },
    sheet: { preBlur: '0.0036 0.0046', scaleR: 0.125, scaleG: 0.082, scaleB: 0.042, specularSlope: 0.5 }
  }
}

const filterParams = computed(() => MODE_PRESETS[glassMaterial.value] ?? MODE_PRESETS.clear)

function ensureOpticalMaps(): void {
  if (initialized || !supportsBackdropSvgFilter()) return
  initialized = true
  for (const shape of shapes) {
    maps[shape] = generateLiquidGlassMap(shape)
    specMaps[shape] = generateLiquidGlassSpecularMap(shape)
  }
  if (maps.pill || maps.card || maps.sheet || maps.chip) {
    enabled.value = true
  }
}

onMounted(() => {
  if (liteMode.value) return
  ensureOpticalMaps()
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('liquid-glass-refract', enabled.value && !liteMode.value)
  }
})

watch(liteMode, (isLite) => {
  if (!isLite) {
    ensureOpticalMaps()
  }
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('liquid-glass-refract', enabled.value && !isLite)
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('liquid-glass-refract')
  }
})
</script>
