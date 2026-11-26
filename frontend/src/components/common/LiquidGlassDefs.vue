<template>
  <!-- Global SVG Optical Refraction & 3-Pass Chromatic Dispersion Filters (Apple Liquid Glass) -->
  <svg
    v-if="enabled"
    class="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden opacity-0"
    aria-hidden="true"
  >
    <defs>
      <!-- Pill / Capsule Lens (floating navbar, dock, buttons) -->
      <filter
        v-if="maps.pill"
        id="lg-refract-pill"
        color-interpolation-filters="sRGB"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
      >
        <feImage
          :href="maps.pill"
          result="dispMap"
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="100%"
          height="100%"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="dispMap"
          scale="26"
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
          in="SourceGraphic"
          in2="dispMap"
          scale="22"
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
          in="SourceGraphic"
          in2="dispMap"
          scale="18"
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
        <feGaussianBlur in="rgb" stdDeviation="0.5" />
      </filter>

      <!-- Card / Bento Lens (feature cards, inspector terminal, stat cards) -->
      <filter
        v-if="maps.card"
        id="lg-refract-card"
        color-interpolation-filters="sRGB"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
      >
        <feImage
          :href="maps.card"
          result="dispMap"
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="100%"
          height="100%"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="dispMap"
          scale="22"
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
          in="SourceGraphic"
          in2="dispMap"
          scale="18"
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
          in="SourceGraphic"
          in2="dispMap"
          scale="14"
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
        <feGaussianBlur in="rgb" stdDeviation="0.4" />
      </filter>

      <!-- Sheet / Modal / Sidebar Lens -->
      <filter
        v-if="maps.sheet"
        id="lg-refract-sheet"
        color-interpolation-filters="sRGB"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
      >
        <feImage
          :href="maps.sheet"
          result="dispMap"
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="100%"
          height="100%"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="dispMap"
          scale="20"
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
          in="SourceGraphic"
          in2="dispMap"
          scale="16"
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
          in="SourceGraphic"
          in2="dispMap"
          scale="13"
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
        <feGaussianBlur in="rgb" stdDeviation="0.4" />
      </filter>
    </defs>
  </svg>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { generateLiquidGlassMap, supportsBackdropSvgFilter } from '@/utils/liquidGlass'

const enabled = ref(false)
const maps = reactive({
  pill: '',
  card: '',
  sheet: ''
})

onMounted(() => {
  if (!supportsBackdropSvgFilter()) return
  maps.pill = generateLiquidGlassMap('pill')
  maps.card = generateLiquidGlassMap('card')
  maps.sheet = generateLiquidGlassMap('sheet')
  if (maps.pill || maps.card || maps.sheet) {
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
