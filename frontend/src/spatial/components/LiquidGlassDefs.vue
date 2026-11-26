<template>
  <!-- Global SVG Optical Refraction, 3-Pass Chromatic Dispersion & Fresnel Specular Filters -->
  <svg
    v-if="enabled"
    class="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden opacity-0"
    aria-hidden="true"
  >
    <defs>
      <filter
        v-for="shape in shapes"
        :key="shape"
        :id="`lg-refract-${shape}`"
        color-interpolation-filters="sRGB"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
      >
        <!-- 1. Subtle pre-lens backdrop softening so bevel refraction stays razor-sharp -->
        <feGaussianBlur
          in="SourceGraphic"
          :stdDeviation="filterParams[shape].preBlur"
          result="softBg"
        />

        <!-- 2. Snell's-law 2D displacement map -->
        <feImage
          v-if="maps[shape]"
          :href="maps[shape]"
          result="dispMap"
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="100%"
          height="100%"
        />

        <!-- 3. 3-pass RGB chromatic dispersion refraction -->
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
          width="100%"
          height="100%"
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
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import {
  generateLiquidGlassMap,
  generateLiquidGlassSpecularMap,
  supportsBackdropSvgFilter,
  type LiquidGlassShape
} from '../utils/liquidGlass'
import { useGlassMaterial, type GlassMaterialMode } from '../composables/useGlassMaterial'

const shapes: LiquidGlassShape[] = ['pill', 'chip', 'card', 'sheet']
const { glassMaterial } = useGlassMaterial()

const enabled = ref(false)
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
  preBlur: number
  scaleR: number
  scaleG: number
  scaleB: number
  specularSlope: number
}

const MODE_PRESETS: Record<GlassMaterialMode, Record<LiquidGlassShape, ShapeOptics>> = {
  clear: {
    pill: { preBlur: 1.0, scaleR: 28, scaleG: 24, scaleB: 20, specularSlope: 0.56 },
    chip: { preBlur: 0.9, scaleR: 24, scaleG: 20, scaleB: 16, specularSlope: 0.54 },
    card: { preBlur: 1.3, scaleR: 24, scaleG: 20, scaleB: 16, specularSlope: 0.44 },
    sheet: { preBlur: 1.8, scaleR: 22, scaleG: 18, scaleB: 15, specularSlope: 0.4 }
  },
  regular: {
    pill: { preBlur: 2.6, scaleR: 20, scaleG: 18, scaleB: 16, specularSlope: 0.38 },
    chip: { preBlur: 2.4, scaleR: 18, scaleG: 16, scaleB: 14, specularSlope: 0.36 },
    card: { preBlur: 3.4, scaleR: 17, scaleG: 15, scaleB: 13, specularSlope: 0.3 },
    sheet: { preBlur: 4.2, scaleR: 16, scaleG: 14, scaleB: 12, specularSlope: 0.28 }
  },
  prism: {
    pill: { preBlur: 0.7, scaleR: 38, scaleG: 26, scaleB: 14, specularSlope: 0.68 },
    chip: { preBlur: 0.6, scaleR: 34, scaleG: 23, scaleB: 12, specularSlope: 0.66 },
    card: { preBlur: 0.9, scaleR: 34, scaleG: 23, scaleB: 12, specularSlope: 0.56 },
    sheet: { preBlur: 1.2, scaleR: 30, scaleG: 20, scaleB: 11, specularSlope: 0.5 }
  }
}

const filterParams = computed(() => MODE_PRESETS[glassMaterial.value] ?? MODE_PRESETS.clear)

onMounted(() => {
  if (!supportsBackdropSvgFilter()) return
  for (const shape of shapes) {
    maps[shape] = generateLiquidGlassMap(shape)
    specMaps[shape] = generateLiquidGlassSpecularMap(shape)
  }
  if (maps.pill || maps.card || maps.sheet || maps.chip) {
    enabled.value = true
    document.documentElement.classList.add('liquid-glass-refract')
  }
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('liquid-glass-refract')
  }
})
</script>
