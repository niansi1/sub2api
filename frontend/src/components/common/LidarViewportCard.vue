<template>
  <LiquidGlassSurface variant="card" :interactive="false" class="lidar-vp-shell relative flex flex-col overflow-hidden">
    <!-- Live 3D LiDAR Point Cloud Canvas -->
    <div class="relative h-full w-full flex-1 overflow-hidden">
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
      <span class="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-primary-400/60"></span>
      <span class="pointer-events-none absolute right-2.5 top-2.5 h-3 w-3 border-r border-t border-primary-400/60"></span>
      <span class="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-primary-400/60"></span>
      <span class="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-primary-400/60"></span>

      <!-- Top Floating HUD Strip -->
      <div class="absolute inset-x-3 top-2.5 z-10 flex flex-wrap items-center justify-between gap-1.5">
        <div class="inline-flex items-center gap-2 rounded-full bg-white/75 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-800 backdrop-blur-md ring-1 ring-black/8 dark:bg-black/45 dark:text-dark-100 dark:ring-white/15">
          <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-500 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
          <span>ASPRS LIDAR · {{ counts.total.toLocaleString() }}</span>
        </div>

        <div class="flex items-center gap-1">
          <!-- Mode Pills -->
          <div class="inline-flex rounded-full bg-white/75 p-0.5 backdrop-blur-md ring-1 ring-black/8 dark:bg-black/45 dark:ring-white/15">
            <button
              v-for="m in modeItems"
              :key="m.key"
              type="button"
              @click="colorMode = m.key"
              class="rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider transition-all"
              :class="
                colorMode === m.key
                  ? 'bg-primary-600 text-white shadow-sm dark:bg-primary-400/35 dark:text-primary-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-dark-300 dark:hover:text-white'
              "
            >
              {{ m.short }}
            </button>
          </div>

          <!-- 3D OBB Toggle -->
          <button
            type="button"
            @click="showBoxes = !showBoxes"
            class="inline-flex items-center gap-1 rounded-full bg-white/75 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-wider backdrop-blur-md ring-1 ring-black/8 transition-colors dark:bg-black/45 dark:ring-white/15"
            :class="showBoxes ? 'text-amber-600 dark:text-amber-300' : 'text-slate-500 dark:text-dark-400'"
            :title="showBoxes ? t('home.lidar.boxesOn') : t('home.lidar.boxesOff')"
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
                ? 'bg-primary-600 text-white shadow-sm dark:bg-primary-500/40 dark:text-white dark:ring-1 dark:ring-primary-300/50'
                : 'bg-white/72 text-slate-700 ring-1 ring-black/8 hover:bg-white/90 dark:bg-black/45 dark:text-dark-200 dark:ring-white/12 dark:hover:bg-black/65'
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
          class="hidden rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[9px] text-primary-200 backdrop-blur-md ring-1 ring-white/15 sm:inline-flex"
        >
          {{ t(`home.lidar.classes.${probe.cls}`) }} · Z {{ probe.z.toFixed(1) }}m · I {{ Math.round(probe.intensity * 100) }}%
        </div>
      </div>
    </div>
  </LiquidGlassSurface>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useColorTheme, type ColorThemeId } from '@/composables/useColorTheme'
import LiquidGlassSurface from '@/components/common/LiquidGlassSurface.vue'
import LidarPointCloudCanvas, {
  type LidarClassCounts,
  type LidarColorMode,
  type LidarHoverProbe,
  type LidarSemanticClass
} from '@/components/common/LidarPointCloudCanvas.vue'

const { t } = useI18n()
const { colorTheme } = useColorTheme()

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
  magma: {
    ground: '#a4847c',
    road: '#f4728c',
    building: '#fb9e4a',
    vegetation: '#e879a5',
    vehicle: '#fee066'
  },
  glacier: {
    ground: '#749ecc',
    road: '#60a5fa',
    building: '#38cefc',
    vegetation: '#34dab0',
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
  return DOT_PALETTES[colorTheme.value][cls]
}

function handleStats(c: LidarClassCounts) {
  counts.value = c
}

function handleProbe(info: LidarHoverProbe | null) {
  probe.value = info
}
</script>
