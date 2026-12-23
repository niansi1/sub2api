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
      class="sp-focus-ring inline-flex h-8 items-center gap-1 rounded-full border px-2 text-xs font-semibold transition-colors"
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
      class="sp-focus-ring inline-flex h-8 items-center gap-1.5 rounded-full border border-white/65 bg-white/45 px-2.5 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-all hover:bg-white/75 hover:text-slate-950 dark:border-white/18 dark:bg-white/[0.08] dark:text-dark-100 dark:hover:bg-white/[0.15] dark:hover:text-white"
      :class="isOpen && 'ring-2 ring-primary-400/45'"
      :title="st('glass.openStudio')"
      :aria-label="st('glass.openStudio')"
      :aria-expanded="isOpen"
      data-testid="liquid-glass-studio-trigger"
    >
      <!-- Refractive Droplet Icon -->
      <svg class="h-3.5 w-3.5 text-primary-600 dark:text-primary-300" viewBox="0 0 20 20" fill="none" aria-hidden="true">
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

    <!-- Teleported Floating Control Center Sheet (positioned via useFloatingPopover) -->
    <Teleport to="body">
      <transition name="lg-studio-pop">
        <div
          v-if="isOpen"
          ref="panelRef"
          class="z-[60] w-[320px] max-w-[calc(100vw-24px)] sm:w-[348px]"
          :style="panelStyle"
          role="dialog"
          :aria-label="st('glass.studioTitle')"
          data-testid="liquid-glass-studio-panel"
        >
          <LiquidGlassSurface variant="sheet" tone="popover" :interactive="false" class="lg-popover-glass p-4">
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
              <SpatialStatusPill
                :tone="liteMode ? 'ok' : 'info'"
                size="xs"
                :mono="true"
                :dot="true"
                :pulse="!liteMode"
                :label="liteMode ? 'LITE' : refractionSupported ? 'SVG' : 'FRESNEL'"
              />
            </div>

            <!-- 0. Master Lite Performance Mode Switch -->
            <div
              class="mb-3.5 flex w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors"
              :class="
                liteMode
                  ? 'border-emerald-500/40 bg-emerald-500/12 dark:border-emerald-400/40 dark:bg-emerald-500/15'
                  : 'border-black/[0.06] bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.04]'
              "
            >
              <label :for="liteSwitchId" class="min-w-0 flex-1 cursor-pointer">
                <div class="flex items-center gap-1.5">
                  <Icon name="bolt" size="xs" :class="liteMode ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-500 dark:text-amber-300'" />
                  <span class="text-xs font-semibold text-slate-900 dark:text-white">
                    {{ st('glass.liteLabel') }}
                  </span>
                </div>
                <p class="mt-0.5 text-[11px] text-slate-500 dark:text-dark-300">
                  {{ st('glass.liteDesc') }}
                </p>
              </label>
              <SpatialSwitch
                :id="liteSwitchId"
                data-testid="studio-lite-mode-switch"
                size="sm"
                :model-value="liteMode"
                :aria-label="st('glass.liteLabel')"
                @update:model-value="setLiteMode"
              />
            </div>

            <!-- 1. Glass Material Segmented Control -->
            <div class="mb-3.5 transition-opacity" :class="liteMode && 'opacity-55'">
              <div class="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                <span>{{ st('glass.materialLabel') }}</span>
                <span class="text-primary-600 dark:text-primary-300">
                  {{ st(`glass.modes.${glassMaterial}Desc`) }}
                </span>
              </div>
              <SpatialSegmentedControl
                :model-value="liteMode ? '' : glassMaterial"
                :options="materialSegmentedOptions"
                size="sm"
                :full-width="true"
                :aria-label="st('glass.materialLabel')"
                @update:model-value="handleSelectMaterial"
              >
                <template #option="{ option }">
                  <span :data-testid="`glass-mode-${option.value}`" class="sp-segmented-label">
                    {{ option.label }}
                  </span>
                </template>
              </SpatialSegmentedControl>
            </div>

            <!-- 2. Optical Color Atmosphere (4 Palettes · OCULI 3-Bar Swatch Chips) -->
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
                  class="sp-focus-ring flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition-all"
                  :class="
                    colorTheme === opt.id
                      ? 'border-primary-400/55 bg-primary-500/12 shadow-sm dark:border-primary-300/45 dark:bg-primary-400/18'
                      : 'border-black/[0.06] bg-black/[0.025] hover:bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]'
                  "
                  :aria-pressed="colorTheme === opt.id"
                  :title="st(opt.labelKey)"
                  :data-testid="`palette-${opt.id}`"
                >
                  <span class="sp-swatch-chip" aria-hidden="true">
                    <span
                      v-for="(hex, idx) in opt.swatches"
                      :key="idx"
                      class="sp-swatch-bar"
                      :style="{ backgroundColor: hex }"
                    ></span>
                  </span>
                  <span class="font-mono text-[9px] font-semibold uppercase tracking-wider text-slate-700 dark:text-dark-200">
                    {{ opt.id }}
                  </span>
                </button>
              </div>
            </div>

            <!-- 3. Appearance & Workspace Layout Segmented Controls -->
            <div class="mb-3 space-y-2.5">
              <div>
                <p class="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ st('glass.appearanceLabel') }}
                </p>
                <SpatialSegmentedControl
                  :model-value="colorMode"
                  :options="appearanceOptions"
                  size="sm"
                  :full-width="true"
                  :aria-label="st('glass.appearanceLabel')"
                  @update:model-value="handleSelectColorMode"
                >
                  <template #option="{ option }">
                    <Icon
                      :name="option.value === 'dark' ? 'moon' : 'sun'"
                      size="xs"
                      class="shrink-0 opacity-85"
                    />
                    <span>{{ option.label }}</span>
                  </template>
                </SpatialSegmentedControl>
              </div>

              <div v-if="showWorkspaceControls">
                <p class="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ st('glass.workspaceLabel') }}
                </p>
                <SpatialSegmentedControl
                  :model-value="layoutMode"
                  :options="layoutOptions"
                  size="sm"
                  :full-width="true"
                  :aria-label="st('glass.workspaceLabel')"
                  @update:model-value="handleSelectLayout"
                >
                  <template #option="{ option }">
                    <Icon
                      :name="option.value === 'island' ? 'grid' : 'swap'"
                      size="xs"
                      class="shrink-0 opacity-80"
                    />
                    <span>{{ option.label }}</span>
                  </template>
                </SpatialSegmentedControl>
              </div>
            </div>

            <!-- 4. Surface Switches: Optical Aura + Optional Bottom Quick Dock -->
            <div class="space-y-2">
              <div
                class="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-black/[0.025] px-3 py-2 dark:border-white/10 dark:bg-white/[0.035]"
                :class="liteMode && 'opacity-55'"
              >
                <label :for="auraSwitchId" class="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <Icon
                    name="sparkles"
                    size="xs"
                    :class="lidarBgEnabled && !liteMode ? 'text-primary-600 dark:text-primary-300' : 'text-slate-400 dark:text-dark-400'"
                  />
                  <span class="truncate text-xs font-semibold text-slate-800 dark:text-dark-100">
                    {{ st('glass.lidarLabel') }}
                  </span>
                </label>
                <SpatialSwitch
                  :id="auraSwitchId"
                  size="sm"
                  :model-value="lidarBgEnabled"
                  :disabled="liteMode"
                  :aria-label="st('glass.lidarLabel')"
                  @update:model-value="setLidarBg"
                />
              </div>

              <div
                v-if="showWorkspaceControls && layoutMode === 'island'"
                class="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-black/[0.025] px-3 py-2 dark:border-white/10 dark:bg-white/[0.035]"
              >
                <label :for="dockSwitchId" class="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <Icon
                    name="grid"
                    size="xs"
                    :class="dockVisible ? 'text-primary-600 dark:text-primary-300' : 'text-slate-400 dark:text-dark-400'"
                  />
                  <span class="truncate text-xs font-semibold text-slate-800 dark:text-dark-100">
                    {{ st('glass.dockLabel') }}
                  </span>
                </label>
                <SpatialSwitch
                  :id="dockSwitchId"
                  size="sm"
                  :model-value="dockVisible"
                  :aria-label="st('glass.dockLabel')"
                  @update:model-value="setDockVisible"
                />
              </div>
            </div>

            <!-- Optical Engine Status Footnote -->
            <div class="sp-tabular mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 font-mono text-[10px] text-slate-500 dark:border-white/10 dark:text-dark-400">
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
import { computed, ref } from 'vue'
import Icon from '@/components/icons/Icon.vue'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import {
  SpatialSegmentedControl,
  SpatialStatusPill,
  SpatialSwitch,
  type SpatialSegmentedOption,
  type SpatialSegmentedValue
} from './primitives'
import { useColorMode, type ColorMode } from '../composables/useColorMode'
import { useColorTheme } from '../composables/useColorTheme'
import { useFloatingPopover } from '../composables/useFloatingPopover'
import { useGlassMaterial, type GlassMaterialMode } from '../composables/useGlassMaterial'
import { useLayoutMode, type ConsoleLayoutMode } from '../composables/useLayoutMode'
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

const instanceUid = Math.random().toString(36).slice(2, 7)
const liteSwitchId = `sp-cc-lite-${instanceUid}`
const auraSwitchId = `sp-cc-aura-${instanceUid}`
const dockSwitchId = `sp-cc-dock-${instanceUid}`

const { st } = useSpatialI18n()
const { colorMode, setColorMode } = useColorMode()
const { colorTheme, colorThemeOptions, setColorTheme } = useColorTheme()
const { glassMaterial, glassMaterialOptions, refractionSupported, setGlassMaterial } =
  useGlassMaterial()
const { layoutMode, dockVisible, setLayoutMode, setDockVisible } = useLayoutMode()
const { lidarBgEnabled, setLidarBg } = useLidarBackground()
const { liteMode, setLiteMode, toggleLiteMode } = usePerformanceMode()

const containerRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)

const {
  isOpen,
  floatingStyle: panelStyle,
  toggle: togglePanel
} = useFloatingPopover({
  triggerRef,
  panelRef,
  ignoreRefs: [containerRef],
  align: 'end',
  placement: 'bottom',
  offset: 12,
  margin: 12,
  fallbackWidth: 348,
  fallbackHeight: 460
})

const materialSegmentedOptions = computed<ReadonlyArray<SpatialSegmentedOption<GlassMaterialMode>>>(() =>
  glassMaterialOptions.map((opt) => ({
    value: opt.id,
    label: st(opt.labelKey)
  }))
)

const appearanceOptions = computed<ReadonlyArray<SpatialSegmentedOption<ColorMode>>>(() => [
  { value: 'light', label: st('glass.light') },
  { value: 'dark', label: st('glass.dark') }
])

const layoutOptions = computed<ReadonlyArray<SpatialSegmentedOption<ConsoleLayoutMode>>>(() => [
  { value: 'island', label: st('glass.islandMode') },
  { value: 'sidebar', label: st('glass.sidebarMode') }
])

function handleSelectMaterial(value: SpatialSegmentedValue): void {
  const mode = value as GlassMaterialMode
  if (liteMode.value) setLiteMode(false)
  setGlassMaterial(mode)
}

function handleSelectColorMode(value: SpatialSegmentedValue): void {
  setColorMode(value as ColorMode)
}

function handleSelectLayout(value: SpatialSegmentedValue): void {
  setLayoutMode(value as ConsoleLayoutMode)
}
</script>

<style scoped>
.sp-swatch-chip {
  display: inline-flex;
  align-items: stretch;
  gap: 3px;
  height: 18px;
  padding: 2.5px;
  border-radius: var(--radius-pill);
  background: rgba(15, 23, 42, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.72);
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.08);
}

.sp-swatch-bar {
  width: 7px;
  border-radius: var(--radius-pill);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.16);
}

.lg-studio-pop-enter-active,
.lg-studio-pop-leave-active {
  transition:
    opacity var(--duration-normal) var(--ease-enter),
    transform var(--duration-normal) var(--ease-spring);
}

.lg-studio-pop-enter-from,
.lg-studio-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
}
</style>

<style>
html.dark .sp-swatch-chip {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.4);
}
</style>
