<template>
  <div ref="containerRef" class="relative inline-flex items-center gap-1">
    <!-- 1-Click Direct Lite / Performance Mode Toggle (no popover required when lagging) -->
    <button
      type="button"
      @click="toggleLiteMode"
      data-testid="ui-lite-mode-toggle"
      :aria-pressed="liteMode"
      :title="liteMode ? st('glass.liteDisableHint') : st('glass.liteEnableHint')"
      :aria-label="liteMode ? st('glass.liteDisableHint') : st('glass.liteEnableHint')"
      class="inline-flex h-8 items-center gap-1 rounded-full border px-2 text-xs font-semibold transition-colors"
      :class="
        liteMode
          ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:border-emerald-400/45 dark:bg-emerald-500/20 dark:text-emerald-200 dark:hover:bg-emerald-500/30'
          : 'border-white/65 bg-white/45 text-slate-600 hover:bg-white/75 hover:text-slate-950 dark:border-white/18 dark:bg-white/[0.08] dark:text-dark-200 dark:hover:bg-white/[0.15] dark:hover:text-white'
      "
    >
      <Icon name="bolt" size="xs" :class="liteMode ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-500 dark:text-amber-300'" />
      <span class="hidden font-mono text-[10px] uppercase tracking-wider sm:inline">
        {{ st('glass.liteShort') }}
      </span>
    </button>

    <!-- Trigger Capsule -->
    <button
      ref="triggerRef"
      type="button"
      @click="togglePanel"
      class="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/65 bg-white/45 px-2.5 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-all hover:bg-white/75 hover:text-slate-950 dark:border-white/18 dark:bg-white/[0.08] dark:text-dark-100 dark:hover:bg-white/[0.15] dark:hover:text-white"
      :class="isOpen && 'ring-2 ring-primary-400/45'"
      :title="st('glass.openStudio')"
      :aria-label="st('glass.openStudio')"
      :aria-expanded="isOpen"
      data-testid="liquid-glass-studio-trigger"
    >
      <!-- Refractive Droplet Icon -->
      <svg class="h-3.5 w-3.5 text-primary-600 dark:text-primary-300" viewBox="0 0 20 20" fill="none">
        <path
          d="M10 2.2C10 2.2 4.2 8.4 4.2 12.6C4.2 15.8 6.8 18.2 10 18.2C13.2 18.2 15.8 15.8 15.8 12.6C15.8 8.4 10 2.2 10 2.2Z"
          stroke="currentColor"
          stroke-width="1.6"
          fill="currentColor"
          fill-opacity="0.16"
        />
        <path
          d="M7.6 12.4C7.6 14 8.7 15.1 10.2 15.2"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linecap="round"
        />
      </svg>
      <span class="hidden font-mono text-[10px] uppercase tracking-wider md:inline">
        {{ liteMode ? st('glass.off') : st(`glass.modes.${glassMaterial}`) }}
      </span>
    </button>

    <!-- Teleported Floating Apple Control Center Liquid Glass Sheet
         Teleporting to body avoids ancestor backdrop-filter Backdrop Root clipping and
         viewport-clamps the panel cleanly on narrow mobile viewports. -->
    <Teleport to="body">
      <transition name="lg-studio-pop">
        <div
          v-if="isOpen"
          ref="panelRef"
          class="fixed z-[60] w-[312px] max-w-[calc(100vw-24px)] sm:w-[336px]"
          :style="panelStyle"
          role="dialog"
          :aria-label="st('glass.studioTitle')"
          data-testid="liquid-glass-studio-panel"
        >
          <LiquidGlassSurface variant="sheet" :interactive="false" class="lg-popover-glass p-4">
            <!-- Header -->
            <div class="mb-3.5 flex items-start justify-between gap-2 border-b border-black/[0.06] pb-3 dark:border-white/10">
              <div>
                <div class="flex items-center gap-2">
                  <span class="h-2 w-2 rounded-full bg-primary-500 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
                  <h3 class="text-xs font-bold tracking-tight text-slate-900 dark:text-white">
                    {{ st('glass.studioTitle') }}
                  </h3>
                </div>
                <p class="mt-0.5 text-[11px] text-slate-500 dark:text-dark-300">
                  {{ st('glass.studioHint') }}
                </p>
              </div>
              <span
                class="shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ring-1"
                :class="
                  liteMode
                    ? 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-400/35'
                    : 'bg-primary-500/12 text-primary-700 ring-primary-500/25 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-400/30'
                "
              >
                {{ liteMode ? 'LITE' : refractionSupported ? 'SVG' : 'FRESNEL' }}
              </span>
            </div>

            <!-- 0. Master Lite Performance Mode Switch -->
            <button
              type="button"
              @click="toggleLiteMode"
              data-testid="studio-lite-mode-switch"
              :aria-pressed="liteMode"
              class="mb-3.5 flex w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors"
              :class="
                liteMode
                  ? 'border-emerald-500/40 bg-emerald-500/12 dark:border-emerald-400/40 dark:bg-emerald-500/15'
                  : 'border-black/[0.06] bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]'
              "
            >
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5">
                  <Icon name="bolt" size="xs" :class="liteMode ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-500 dark:text-amber-300'" />
                  <span class="text-xs font-semibold text-slate-900 dark:text-white">
                    {{ st('glass.liteLabel') }}
                  </span>
                </div>
                <p class="mt-0.5 text-[11px] text-slate-500 dark:text-dark-300">
                  {{ st('glass.liteDesc') }}
                </p>
              </div>
              <span
                class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors"
                :class="liteMode ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-white/20'"
              >
                <span
                  class="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
                  :class="liteMode ? 'translate-x-[19px]' : 'translate-x-[3px]'"
                ></span>
              </span>
            </button>

            <!-- 1. Glass Material Segmented Liquid Pill -->
            <div class="mb-3.5 transition-opacity" :class="liteMode && 'opacity-50'">
              <div class="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                <span>{{ st('glass.materialLabel') }}</span>
                <span class="text-primary-600 dark:text-primary-300">
                  {{ st(`glass.modes.${glassMaterial}Desc`) }}
                </span>
              </div>
              <div
                class="relative grid grid-cols-3 rounded-full border border-black/[0.06] bg-black/[0.04] p-1 dark:border-white/12 dark:bg-white/[0.05]"
                role="radiogroup"
                :aria-label="st('glass.materialLabel')"
              >
                <!-- Fluid Sliding Liquid Glass Droplet -->
                <span
                  class="lg-sliding-indicator"
                  :style="materialSliderStyle"
                  aria-hidden="true"
                ></span>
                <button
                  v-for="opt in glassMaterialOptions"
                  :key="opt.id"
                  type="button"
                  role="radio"
                  :aria-checked="glassMaterial === opt.id"
                  @click="handleSelectMaterial(opt.id)"
                  class="relative z-10 rounded-full px-2 py-1.5 text-center text-xs font-semibold transition-colors"
                  :class="
                    glassMaterial === opt.id
                      ? 'text-slate-950 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-dark-300 dark:hover:text-white'
                  "
                  :data-testid="`glass-mode-${opt.id}`"
                >
                  {{ st(opt.labelKey) }}
                </button>
              </div>
            </div>

            <!-- 2. Optical Color Atmosphere (4 Palettes) -->
            <div class="mb-3.5">
              <div class="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                <span>{{ st('glass.paletteLabel') }}</span>
                <span class="truncate pl-2 text-[10px] normal-case text-slate-700 dark:text-dark-200">
                  {{ st(`themes.${colorTheme}`) }}
                </span>
              </div>
              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="opt in colorThemeOptions"
                  :key="opt.id"
                  type="button"
                  @click="setColorTheme(opt.id)"
                  class="flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition-all"
                  :class="
                    colorTheme === opt.id
                      ? 'border-primary-400/50 bg-primary-500/12 shadow-sm dark:border-primary-300/45 dark:bg-primary-400/18'
                      : 'border-black/[0.05] bg-black/[0.025] hover:bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]'
                  "
                  :aria-pressed="colorTheme === opt.id"
                  :title="st(opt.labelKey)"
                  :data-testid="`palette-${opt.id}`"
                >
                  <span class="h-5 w-5 rounded-full shadow-md ring-2 ring-white/70 dark:ring-white/25" :class="opt.swatchClass"></span>
                  <span class="font-mono text-[9px] font-semibold uppercase tracking-wider text-slate-700 dark:text-dark-200">
                    {{ opt.id }}
                  </span>
                </button>
              </div>
            </div>

            <!-- 3. Quick Bento Toggles (Appearance + LiDAR + Optional Workspace Controls) -->
            <div class="grid grid-cols-2 gap-2">
              <!-- Appearance -->
              <button
                type="button"
                @click="toggleDarkMode"
                class="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-black/[0.03] px-3 py-2 text-left transition-colors hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
              >
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
                    {{ st('glass.appearanceLabel') }}
                  </p>
                  <p class="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                    {{ isDark ? st('glass.dark') : st('glass.light') }}
                  </p>
                </div>
                <Icon :name="isDark ? 'moon' : 'sun'" size="sm" class="text-primary-600 dark:text-primary-300" />
              </button>

              <!-- 3D LiDAR Stage -->
              <button
                type="button"
                @click="toggleLidarBg"
                class="flex items-center justify-between rounded-2xl border px-3 py-2 text-left transition-colors"
                :class="
                  lidarBgEnabled
                    ? 'border-primary-500/30 bg-primary-500/12 dark:border-primary-400/35 dark:bg-primary-400/16'
                    : 'border-black/[0.06] bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]'
                "
              >
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
                    {{ st('glass.lidarLabel') }}
                  </p>
                  <p class="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                    {{ lidarBgEnabled ? st('glass.on') : st('glass.off') }}
                  </p>
                </div>
                <Icon
                  name="sparkles"
                  size="sm"
                  :class="lidarBgEnabled ? 'text-primary-600 dark:text-primary-300' : 'text-slate-400 dark:text-dark-400'"
                />
              </button>

              <!-- Workspace Layout (console only) -->
              <button
                v-if="showWorkspaceControls"
                type="button"
                @click="toggleLayoutMode"
                class="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-black/[0.03] px-3 py-2 text-left transition-colors hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
              >
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
                    {{ st('glass.workspaceLabel') }}
                  </p>
                  <p class="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                    {{ layoutMode === 'island' ? st('glass.islandMode') : st('glass.sidebarMode') }}
                  </p>
                </div>
                <Icon name="swap" size="sm" class="text-primary-600 dark:text-primary-300" />
              </button>

              <!-- Bottom Quick Dock (console + island mode only) -->
              <button
                v-if="showWorkspaceControls && layoutMode === 'island'"
                type="button"
                @click="toggleDockVisible"
                class="flex items-center justify-between rounded-2xl border px-3 py-2 text-left transition-colors"
                :class="
                  dockVisible
                    ? 'border-primary-500/30 bg-primary-500/12 dark:border-primary-400/35 dark:bg-primary-400/16'
                    : 'border-black/[0.06] bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]'
                "
              >
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
                    {{ st('glass.dockLabel') }}
                  </p>
                  <p class="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                    {{ dockVisible ? st('glass.on') : st('glass.off') }}
                  </p>
                </div>
                <Icon
                  name="grid"
                  size="sm"
                  :class="dockVisible ? 'text-primary-600 dark:text-primary-300' : 'text-slate-400 dark:text-dark-400'"
                />
              </button>
            </div>

            <!-- Optical Engine Status Footnote -->
            <div class="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 font-mono text-[10px] text-slate-500 dark:border-white/10 dark:text-dark-400">
              <span class="inline-flex items-center gap-1.5">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                <span>{{ liteMode ? st('glass.liteActiveStatus') : refractionSupported ? st('glass.refractionActive') : st('glass.refractionFallback') }}</span>
              </span>
              <span>{{ liteMode ? '0 GPU' : 'n=1.48' }}</span>
            </div>
          </LiquidGlassSurface>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '@/components/icons/Icon.vue'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import { useColorTheme } from '../composables/useColorTheme'
import { useGlassMaterial, type GlassMaterialMode } from '../composables/useGlassMaterial'
import { useLayoutMode } from '../composables/useLayoutMode'
import { useLidarBackground } from '../composables/useLidarBackground'
import { usePerformanceMode } from '../composables/usePerformanceMode'
import { useSpatialI18n } from '../locales'

withDefaults(
  defineProps<{
    showWorkspaceControls?: boolean
  }>(),
  {
    showWorkspaceControls: false
  }
)

const { st } = useSpatialI18n()
const { colorTheme, colorThemeOptions, setColorTheme } = useColorTheme()
const { glassMaterial, glassMaterialOptions, refractionSupported, setGlassMaterial } =
  useGlassMaterial()
const { layoutMode, dockVisible, toggleLayoutMode, toggleDockVisible } = useLayoutMode()
const { lidarBgEnabled, toggleLidarBg } = useLidarBackground()
const { liteMode, setLiteMode, toggleLiteMode } = usePerformanceMode()

function handleSelectMaterial(mode: GlassMaterialMode) {
  if (liteMode.value) setLiteMode(false)
  setGlassMaterial(mode)
}

const containerRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const panelTop = ref(64)
const panelLeft = ref(12)
const isDark = ref(
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
)

let themeObserver: MutationObserver | null = null

const panelStyle = computed(() => ({
  top: `${panelTop.value}px`,
  left: `${panelLeft.value}px`
}))

const materialSliderStyle = computed(() => {
  const idx = Math.max(
    0,
    glassMaterialOptions.findIndex((opt) => opt.id === glassMaterial.value)
  )
  return {
    width: 'calc((100% - 8px) / 3)',
    transform: `translateX(calc(${idx} * 100% + 4px))`
  }
})

function updatePanelPosition() {
  if (typeof window === 'undefined' || !triggerRef.value) return
  const margin = 12
  const vw = window.innerWidth || 375
  const vh = window.innerHeight || 800
  const rect = triggerRef.value.getBoundingClientRect()
  const measuredW = panelRef.value?.offsetWidth || (vw >= 640 ? 336 : 312)
  const panelW = Math.min(measuredW, Math.max(240, vw - margin * 2))
  const panelH = panelRef.value?.offsetHeight || 360

  const preferredLeft = rect.right - panelW
  const clampedLeft = Math.max(margin, Math.min(preferredLeft, vw - panelW - margin))
  const preferredTop = rect.bottom + 12
  const clampedTop = Math.max(margin, Math.min(preferredTop, Math.max(margin, vh - panelH - margin)))

  panelLeft.value = Math.round(clampedLeft)
  panelTop.value = Math.round(clampedTop)
}

function togglePanel() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    updatePanelPosition()
    void nextTick(updatePanelPosition)
  }
}

function toggleDarkMode() {
  const next = !isDark.value
  isDark.value = next
  if (typeof document !== 'undefined') {
    const html = document.documentElement
    html.classList.add('theme-switching')
    html.classList.toggle('dark', next)
    void html.offsetWidth
    window.requestAnimationFrame(() => {
      html.classList.remove('theme-switching')
    })
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }
}

function handleDocumentClick(e: MouseEvent) {
  if (!isOpen.value) return
  const target = e.target as Node
  if (containerRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return
  }
  isOpen.value = false
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

watch(isOpen, (open) => {
  if (typeof window === 'undefined') return
  if (open) {
    updatePanelPosition()
    void nextTick(updatePanelPosition)
    window.addEventListener('resize', updatePanelPosition, { passive: true })
    window.addEventListener('scroll', updatePanelPosition, { passive: true, capture: true })
  } else {
    window.removeEventListener('resize', updatePanelPosition)
    window.removeEventListener('scroll', updatePanelPosition, true)
  }
})

onMounted(() => {
  if (typeof document === 'undefined') return
  isDark.value = document.documentElement.classList.contains('dark')
  themeObserver = new MutationObserver(() => {
    isDark.value = document.documentElement.classList.contains('dark')
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  })
  document.addEventListener('click', handleDocumentClick)
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  if (typeof document !== 'undefined') {
    document.removeEventListener('click', handleDocumentClick)
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('resize', updatePanelPosition)
    window.removeEventListener('scroll', updatePanelPosition, true)
  }
})
</script>

<style scoped>
.lg-studio-pop-enter-active,
.lg-studio-pop-leave-active {
  transition:
    opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.24s cubic-bezier(0.22, 1.15, 0.36, 1);
}
.lg-studio-pop-enter-from,
.lg-studio-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
}
</style>
