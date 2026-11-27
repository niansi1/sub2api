<template>
  <LiquidGlassSurface variant="card" :interactive="false" class="lidar-vp-shell relative flex flex-col overflow-hidden">
    <!-- Lite Mode Zero-GPU Standby Plaque -->
    <div
      v-if="liteMode"
      data-testid="lidar-lite-standby"
      class="flex h-full min-h-[180px] flex-col items-center justify-center gap-2.5 p-5 text-center"
    >
      <div class="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
        <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
        <span>{{ st('glass.liteShort') }} · 0 GPU</span>
      </div>
      <p class="text-xs font-semibold text-slate-800 dark:text-white">
        {{ st('glass.liteStandbyTitle') }}
      </p>
      <p class="max-w-xs text-[11px] text-slate-500 dark:text-dark-300">
        {{ st('glass.liteStandbyDesc') }}
      </p>
      <button
        type="button"
        data-testid="lidar-lite-resume"
        @click="setLiteMode(false)"
        class="mt-1 rounded-full border border-primary-500/35 bg-primary-500/10 px-3.5 py-1 text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-500/20 dark:text-primary-200"
      >
        {{ st('glass.liteResumeBtn') }}
      </button>
    </div>

    <!-- Live 3D LiDAR Point Cloud Canvas -->
    <div v-else class="relative h-full w-full flex-1 overflow-hidden">
      <LidarPointCloudCanvas
        variant="viewport"
        :active-class="activeClass"
        :color-mode="colorMode"
        :show-boxes="showBoxes"
        :interactive="true"
        @stats="handleStats"
        @probe="handleProbe"
      />

      <!-- Corner Calibration Reticles -->
      <span class="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-primary-400/65"></span>
      <span class="pointer-events-none absolute right-2.5 top-2.5 h-3 w-3 border-r border-t border-primary-400/65"></span>
      <span class="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-primary-400/65"></span>
      <span class="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-primary-400/65"></span>

      <!-- Top Floating Liquid Glass HUD Strip -->
      <div class="absolute inset-x-3 top-2.5 z-10 flex flex-wrap items-center justify-between gap-1.5">
        <div class="inline-flex items-center gap-2 rounded-full bg-white/55 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md ring-1 ring-white/70 dark:bg-black/45 dark:text-dark-100 dark:ring-white/18">
          <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-500 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
          <span>ASPRS LIDAR · {{ counts.total.toLocaleString() }}</span>
        </div>

        <div class="flex items-center gap-1">
          <!-- Mode Pills -->
          <div class="inline-flex rounded-full bg-white/55 p-0.5 backdrop-blur-md ring-1 ring-white/70 dark:bg-black/45 dark:ring-white/18">
            <button
              v-for="m in modeItems"
              :key="m.key"
              type="button"
              @click="colorMode = m.key"
              class="rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider transition-all"
              :class="
                colorMode === m.key
                  ? 'bg-primary-600 text-white shadow-sm dark:bg-primary-400/40 dark:text-primary-100'
                  : 'text-slate-700 hover:text-slate-950 dark:text-dark-300 dark:hover:text-white'
              "
            >
              {{ m.short }}
            </button>
          </div>

          <!-- 3D OBB Toggle -->
          <button
            type="button"
            @click="showBoxes = !showBoxes"
            class="inline-flex items-center gap-1 rounded-full bg-white/55 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-wider backdrop-blur-md ring-1 ring-white/70 transition-colors dark:bg-black/45 dark:ring-white/18"
            :class="showBoxes ? 'text-amber-600 dark:text-amber-300' : 'text-slate-500 dark:text-dark-400'"
            :title="showBoxes ? st('boxesOn') : st('boxesOff')"
          >
            <span class="h-1.5 w-1.5 rounded-full" :class="showBoxes ? 'bg-amber-400' : 'bg-slate-400'"></span>
            <span>OBB</span>
          </button>
        </div>
      </div>

      <!-- Bottom Semantic Classification Filter Bar & Live Probe Telemetry -->
      <div class="absolute inset-x-3 bottom-2.5 z-10 flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-center gap-1">
          <button
            v-for="cls in classItems"
            :key="cls.key"
            type="button"
            @click="activeClass = cls.key"
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold backdrop-blur-md transition-all"
            :class="
              activeClass === cls.key
                ? 'bg-primary-600 text-white shadow-sm dark:bg-primary-500/45 dark:text-white dark:ring-1 dark:ring-primary-300/55'
                : 'bg-white/55 text-slate-700 ring-1 ring-white/70 hover:bg-white/80 dark:bg-black/45 dark:text-dark-200 dark:ring-white/15 dark:hover:bg-black/65'
            "
          >
            <span
              class="h-1.5 w-1.5 rounded-full"
              :style="cls.key !== 'all' ? { backgroundColor: dotColor(cls.key) } : undefined"
              :class="cls.key === 'all' && 'bg-gradient-to-r from-primary-400 to-amber-400'"
            ></span>
            <span>{{ cls.code }}</span>
          </button>
        </div>

        <div
          v-if="probe"
          class="hidden rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[9px] text-primary-200 backdrop-blur-md ring-1 ring-white/18 sm:inline-flex"
        >
          {{ st(`classes.${probe.cls}`) }} · Z {{ probe.z.toFixed(1) }}m · I {{ Math.round(probe.intensity * 100) }}%
        </div>
      </div>
    </div>
  </LiquidGlassSurface>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useColorTheme, type ColorThemeId } from '../composables/useColorTheme'
import { usePerformanceMode } from '../composables/usePerformanceMode'
import { useSpatialI18n } from '../locales'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import LidarPointCloudCanvas, {
  type LidarClassCounts,
  type LidarColorMode,
  type LidarHoverProbe,
  type LidarSemanticClass
} from './LidarPointCloudCanvas.vue'

const { st } = useSpatialI18n()
const { colorTheme } = useColorTheme()
const { liteMode, setLiteMode } = usePerformanceMode()

const activeClass = ref<LidarSemanticClass | 'all'>('all')
const colorMode = ref<LidarColorMode>('semantic')
const showBoxes = ref(true)
const probe = ref<LidarHoverProbe | null>(null)
const counts = ref<LidarClassCounts>({
  total: 0,
  ground: 0,
  road: 0,
  building: 0,
  vegetation: 0,
  vehicle: 0
})

const DOT_PALETTES: Record<ColorThemeId, Record<LidarSemanticClass, string>> = {
  astral: {
    ground: '#818cf8',
    road: '#b08aff',
    building: '#60b9ff',
    vegetation: '#c076f8',
    vehicle: '#ffa24a'
  },
  glacier: {
    ground: '#749ecc',
    road: '#60a5fa',
    building: '#38cefc',
    vegetation: '#34dab0',
    vehicle: '#fbbf24'
  },
  magma: {
    ground: '#a4847c',
    road: '#f4728c',
    building: '#fb9e4a',
    vegetation: '#e879a5',
    vehicle: '#fee066'
  },
  prism: {
    ground: '#5eead4',
    road: '#38bdf8',
    building: '#34d399',
    vegetation: '#a78bfa',
    vehicle: '#fbbf24'
  }
}

const modeItems: Array<{ key: LidarColorMode; short: string }> = [
  { key: 'semantic', short: 'SEM' },
  { key: 'elevation', short: 'ELV' },
  { key: 'intensity', short: 'INT' }
]

const classItems: Array<{ key: LidarSemanticClass | 'all'; code: string }> = [
  { key: 'all', code: 'ALL' },
  { key: 'ground', code: 'C2' },
  { key: 'road', code: 'C11' },
  { key: 'building', code: 'C6' },
  { key: 'vegetation', code: 'C5' },
  { key: 'vehicle', code: 'C7' }
]

function dotColor(cls: LidarSemanticClass): string {
  return (DOT_PALETTES[colorTheme.value] ?? DOT_PALETTES.astral)[cls]
}

function handleStats(c: LidarClassCounts) {
  counts.value = c
}

function handleProbe(info: LidarHoverProbe | null) {
  probe.value = info
}
</script>
