<template>
  <Teleport to="body">
    <transition name="cmd-fade">
      <div
        v-if="commandPaletteOpen"
        class="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[11vh]"
      >
        <!-- Independent Scrim Sibling (prevents Chromium nested backdrop-filter suppression) -->
        <div
          class="fixed inset-0"
          :class="
            liteMode
              ? 'bg-[var(--lite-scrim)]'
              : 'bg-slate-950/28 backdrop-blur-md dark:bg-black/60'
          "
          data-testid="command-palette-scrim"
          aria-hidden="true"
          @click="handleClose(true)"
        ></div>

        <div
          ref="dialogRef"
          class="relative z-10 w-full max-w-xl"
          role="dialog"
          aria-modal="true"
          :aria-label="st('cmd.title')"
          @keydown.tab="handleDialogTab"
        >
          <LiquidGlassSurface variant="sheet" tone="popover" :interactive="false" class="lg-popover-glass overflow-hidden">
            <!-- WAI-ARIA Combobox Search Input Header -->
            <div class="flex items-center gap-3 border-b border-black/8 px-4 py-3.5 dark:border-white/12">
              <Icon name="search" size="md" class="shrink-0 text-primary-500 dark:text-primary-300" />
              <input
                ref="inputRef"
                v-model="query"
                type="text"
                role="combobox"
                aria-autocomplete="list"
                :aria-expanded="commandPaletteOpen ? 'true' : 'false'"
                aria-haspopup="listbox"
                :aria-controls="listboxId"
                :aria-activedescendant="activeOptionId"
                :aria-label="st('cmd.title')"
                autocomplete="off"
                spellcheck="false"
                class="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-dark-400"
                :placeholder="st('cmd.placeholder')"
                @keydown.down.prevent="moveSelection(1)"
                @keydown.up.prevent="moveSelection(-1)"
                @keydown.page-down.prevent="moveSelection(5)"
                @keydown.page-up.prevent="moveSelection(-5)"
                @keydown.enter.prevent="executeSelected"
                @keydown.esc.prevent.stop="handleClose(true)"
              />

              <button
                v-if="query.trim().length > 0"
                type="button"
                class="sp-focus-ring flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-black/5 hover:text-slate-700 dark:text-dark-300 dark:hover:bg-white/10 dark:hover:text-white"
                :aria-label="sst('cmd.clearSearch')"
                @click="clearQuery"
              >
                <svg class="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                  <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                </svg>
              </button>

              <kbd class="sp-kbd shrink-0">ESC</kbd>
            </div>

            <!-- WAI-ARIA Listbox Results -->
            <div
              :id="listboxId"
              ref="listboxRef"
              role="listbox"
              :aria-label="st('cmd.title')"
              class="max-h-[54vh] overflow-y-auto p-2.5"
            >
              <div v-if="entries.length === 0" class="py-10 text-center">
                <p class="font-mono text-xs uppercase tracking-widest text-slate-400 dark:text-dark-400">
                  {{ st('cmd.empty') }}
                </p>
              </div>

              <div v-else class="space-y-1">
                <template v-for="(entry, idx) in entries" :key="entry.id">
                  <div
                    v-if="idx === 0 || entries[idx - 1].group !== entry.group"
                    role="presentation"
                    class="px-3 pb-1 pt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-dark-400"
                  >
                    {{ entry.group }}
                  </div>
                  <button
                    :id="optionDomId(entry.id)"
                    type="button"
                    role="option"
                    tabindex="-1"
                    :aria-selected="selectedIndex === idx"
                    @click="runEntry(entry)"
                    @mouseenter="selectedIndex = idx"
                    class="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors"
                    :class="
                      selectedIndex === idx
                        ? 'bg-primary-500/15 text-primary-800 ring-1 ring-primary-500/30 dark:bg-primary-400/20 dark:text-white dark:ring-primary-400/35'
                        : 'text-slate-700 hover:bg-black/[0.04] dark:text-dark-100 dark:hover:bg-white/[0.06]'
                    "
                  >
                    <span
                      class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/75 text-primary-600 ring-1 ring-black/5 dark:bg-white/[0.07] dark:text-primary-300 dark:ring-white/10"
                    >
                      <span
                        v-if="entry.swatches"
                        class="inline-flex items-center gap-[2px]"
                        aria-hidden="true"
                      >
                        <span
                          v-for="(hex, sIdx) in entry.swatches"
                          :key="sIdx"
                          class="h-3.5 w-1.5 rounded-full"
                          :style="{ backgroundColor: hex }"
                        ></span>
                      </span>
                      <Icon v-else :name="(entry.iconName as any)" size="sm" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-sm font-medium">{{ entry.label }}</span>
                      <span class="block truncate font-mono text-[10px] opacity-60">{{ entry.hint }}</span>
                    </span>
                    <kbd v-if="selectedIndex === idx" class="sp-kbd shrink-0">↵</kbd>
                  </button>
                </template>
              </div>
            </div>

            <!-- Footer Keycap Legend -->
            <div class="flex flex-wrap items-center justify-between gap-2 border-t border-black/8 bg-black/[0.02] px-4 py-2 font-mono text-[10px] text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-dark-400">
              <span class="sp-tabular" aria-live="polite">
                {{ sst('cmd.resultsCount', { count: entries.length }) }}
              </span>
              <div class="flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-1">
                  <kbd class="sp-kbd">↑</kbd>
                  <kbd class="sp-kbd">↓</kbd>
                  <span>{{ st('cmd.navigate') }}</span>
                </span>
                <span class="inline-flex items-center gap-1">
                  <kbd class="sp-kbd">↵</kbd>
                  <span>{{ st('cmd.select') }}</span>
                </span>
                <span class="hidden items-center gap-1 sm:inline-flex">
                  <kbd class="sp-kbd">{{ modKeyLabel }}</kbd>
                  <kbd class="sp-kbd">K</kbd>
                  <span>{{ sst('cmd.shortcutHint') }}</span>
                </span>
              </div>
            </div>
          </LiquidGlassSurface>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useColorMode } from '../composables/useColorMode'
import { useCommandPalette, useSpatialNavigation } from '../composables/useSpatialNavigation'
import { COLOR_THEME_OPTIONS, useColorTheme } from '../composables/useColorTheme'
import { useGlassMaterial } from '../composables/useGlassMaterial'
import { useLidarBackground } from '../composables/useLidarBackground'
import { usePerformanceMode } from '../composables/usePerformanceMode'
import { useLayoutMode } from '../composables/useLayoutMode'
import { useShellLocales } from '../locales/slices/shell'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import Icon from '@/components/icons/Icon.vue'

interface PaletteEntry {
  id: string
  group: string
  label: string
  hint: string
  iconName: string
  swatches?: readonly [string, string, string]
  searchText: string
  navigates?: boolean
  action: () => void
}

const listboxId = 'spatial-command-palette-listbox'

const router = useRouter()
const { t } = useI18n()
const { st, sst, modKeyLabel } = useShellLocales()
const { isDark, toggleColorMode } = useColorMode()
const { commandPaletteOpen, closeCommandPalette, toggleCommandPalette } = useCommandPalette()
const { flatNavItems } = useSpatialNavigation()
const { setColorTheme } = useColorTheme()
const { setGlassMaterial } = useGlassMaterial()
const { lidarBgEnabled, toggleLidarBg } = useLidarBackground()
const { liteMode, toggleLiteMode } = usePerformanceMode()
const { layoutMode, dockVisible, toggleLayoutMode, toggleDockVisible } = useLayoutMode()

const dialogRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const listboxRef = ref<HTMLElement | null>(null)
const query = ref('')
const selectedIndex = ref(0)

let previouslyFocused: HTMLElement | null = null
let shouldRestoreFocusOnClose = true
let appRootEl: (HTMLElement & { inert?: boolean }) | null = null
let previousAppInert = false

function optionDomId(entryId: string): string {
  return `sp-cmd-opt-${entryId.replace(/[^a-zA-Z0-9_-]/g, '-')}`
}

const paletteKeywords: Record<string, string> = {
  glacier: 'glacier tahoe crystal azure ice theme palette 冰川 棱镜 晶蓝 配色 主题',
  astral: 'astral obsidian iris indigo theme palette 曜石 星芒 靛紫 配色 主题',
  magma: 'magma amber titanium warm theme palette 琥珀 钛金 配色 主题',
  prism: 'prism emerald opal aurora theme palette 翡翠 欧泊 极光 配色 主题'
}

const paletteHints: Record<string, string> = {
  glacier: 'PALETTE // TAHOE GLACIER',
  astral: 'PALETTE // OBSIDIAN IRIS',
  magma: 'PALETTE // DESERT TITANIUM',
  prism: 'PALETTE // AURORA OPAL'
}

const allEntries = computed<PaletteEntry[]>(() => {
  const navGroup = st('cmd.groupRoutes')
  const glassGroup = sst('cmd.groupGlass')
  const paletteGroup = sst('cmd.groupPalettes')
  const actionGroup = st('cmd.groupActions')

  const routeEntries: PaletteEntry[] = flatNavItems.value.map((item) => ({
    id: `route:${item.path}`,
    group: navGroup,
    label: item.label,
    hint: `${item.domainLabel} · ${item.path}`,
    iconName: item.iconName,
    searchText: `${item.label} ${item.domainLabel} ${item.path} ${item.keywords ?? ''}`.toLowerCase(),
    navigates: true,
    action: () => {
      void router.push(item.path)
    }
  }))

  const glassEntries: PaletteEntry[] = [
    {
      id: 'act:lite-mode',
      group: glassGroup,
      label: `${st('glass.liteLabel')}: ${liteMode.value ? st('glass.off') : st('glass.on')}`,
      hint: 'PERFORMANCE // ZERO BLUR · ZERO MOTION',
      iconName: 'bolt',
      searchText: 'lite performance fast lag smooth disable effects 极简 流畅 性能 卡顿 关闭特效 简洁',
      action: () => toggleLiteMode()
    },
    {
      id: 'act:glass-clear',
      group: glassGroup,
      label: `${st('glass.materialLabel')}: ${st('glass.modes.clear')}`,
      hint: 'OPTICS // CRYSTAL LIQUID GLASS',
      iconName: 'sparkles',
      searchText: 'liquid glass clear crystal refraction 液态玻璃 晶透 折射',
      action: () => setGlassMaterial('clear')
    },
    {
      id: 'act:glass-regular',
      group: glassGroup,
      label: `${st('glass.materialLabel')}: ${st('glass.modes.regular')}`,
      hint: 'OPTICS // ADAPTIVE FROST GLASS',
      iconName: 'sparkles',
      searchText: 'liquid glass regular frost adaptive 液态玻璃 柔雾 磨砂',
      action: () => setGlassMaterial('regular')
    },
    {
      id: 'act:glass-prism',
      group: glassGroup,
      label: `${st('glass.materialLabel')}: ${st('glass.modes.prism')}`,
      hint: 'OPTICS // RGB PRISM DISPERSION',
      iconName: 'sparkles',
      searchText: 'liquid glass prism rainbow rgb dispersion 液态玻璃 棱镜 色散',
      action: () => setGlassMaterial('prism')
    }
  ]

  const paletteEntries: PaletteEntry[] = COLOR_THEME_OPTIONS.map((opt) => ({
    id: `act:theme-${opt.id}`,
    group: paletteGroup,
    label: st(opt.labelKey),
    hint: paletteHints[opt.id] || `PALETTE // ${opt.id.toUpperCase()}`,
    iconName: 'sparkles',
    swatches: opt.swatches,
    searchText: paletteKeywords[opt.id] || opt.id,
    action: () => setColorTheme(opt.id)
  }))

  const workspaceEntries: PaletteEntry[] = [
    {
      id: 'act:dark-light',
      group: actionGroup,
      label: `${t('nav.lightMode')} / ${t('nav.darkMode')}`,
      hint: isDark.value ? 'APPEARANCE // SWITCH TO LIGHT' : 'APPEARANCE // SWITCH TO DARK',
      iconName: isDark.value ? 'sun' : 'moon',
      searchText: 'dark light mode appearance theme 深色 浅色 外观 切换',
      action: () => {
        toggleColorMode()
      }
    },
    {
      id: 'act:lidar-bg',
      group: actionGroup,
      label: lidarBgEnabled.value ? st('toggleAmbientOn') : st('toggleAmbientOff'),
      hint: 'STAGE // OPTICAL AURA',
      iconName: 'sparkles',
      searchText: 'aura glow ambient backdrop background 光晕 氛围 背景 特效',
      action: () => toggleLidarBg()
    },
    {
      id: 'act:layout-mode',
      group: actionGroup,
      label: layoutMode.value === 'island' ? st('layoutToSidebar') : st('layoutToIsland'),
      hint: 'LAYOUT // ISLAND ↔ SIDEBAR',
      iconName: 'swap',
      searchText: 'layout sidebar island dock 布局 侧边栏 导航岛',
      action: () => toggleLayoutMode()
    },
    {
      id: 'act:dock-toggle',
      group: actionGroup,
      label: `${st('glass.dockLabel')}: ${dockVisible.value ? st('glass.off') : st('glass.on')}`,
      hint: 'DOCK // FLOATING GLASS CAPSULE',
      iconName: 'grid',
      searchText: 'dock bottom quick bar 底部坞 悬浮坞 快捷栏',
      action: () => toggleDockVisible()
    }
  ]

  return [...routeEntries, ...glassEntries, ...paletteEntries, ...workspaceEntries]
})

const entries = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allEntries.value
  const tokens = q.split(/\s+/).filter(Boolean)
  return allEntries.value.filter((entry) => tokens.every((tok) => entry.searchText.includes(tok)))
})

const activeOptionId = computed(() => {
  const active = entries.value[selectedIndex.value]
  return active ? optionDomId(active.id) : undefined
})

function setBackgroundInert(locked: boolean): void {
  if (typeof document === 'undefined') return
  if (locked) {
    const el = document.getElementById('app') as (HTMLElement & { inert?: boolean }) | null
    if (el && !el.contains(dialogRef.value)) {
      appRootEl = el
      previousAppInert = Boolean(el.inert)
      el.inert = true
    }
  } else if (appRootEl) {
    appRootEl.inert = previousAppInert
    appRootEl = null
  }
}

function scrollActiveIntoView(): void {
  const id = activeOptionId.value
  if (!id || !listboxRef.value) return
  const escaped = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(id) : id
  const activeEl = listboxRef.value.querySelector<HTMLElement>(`#${escaped}`)
  activeEl?.scrollIntoView?.({ block: 'nearest' })
}

function handleClose(restoreFocus: boolean): void {
  shouldRestoreFocusOnClose = restoreFocus
  closeCommandPalette()
}

function clearQuery(): void {
  query.value = ''
  selectedIndex.value = 0
  inputRef.value?.focus()
}

function handleDialogTab(event: KeyboardEvent): void {
  if (!dialogRef.value) return
  const focusables = Array.from(
    dialogRef.value.querySelectorAll<HTMLElement>(
      'input:not([disabled]), button:not([disabled]):not([tabindex="-1"]), [href], [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null || el === document.activeElement)

  if (focusables.length === 0) {
    event.preventDefault()
    return
  }

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const current = document.activeElement as HTMLElement | null

  if (event.shiftKey) {
    if (!current || current === first || !dialogRef.value.contains(current)) {
      event.preventDefault()
      last.focus()
    }
  } else if (!current || current === last || !dialogRef.value.contains(current)) {
    event.preventDefault()
    first.focus()
  }
}

watch(entries, () => {
  selectedIndex.value = 0
})

watch(commandPaletteOpen, (open) => {
  if (open) {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      previouslyFocused = document.activeElement
    } else {
      previouslyFocused = null
    }
    shouldRestoreFocusOnClose = true
    query.value = ''
    selectedIndex.value = 0
    void nextTick(() => {
      setBackgroundInert(true)
      inputRef.value?.focus()
    })
  } else {
    setBackgroundInert(false)
    if (shouldRestoreFocusOnClose && previouslyFocused?.isConnected) {
      previouslyFocused.focus()
    }
    previouslyFocused = null
    shouldRestoreFocusOnClose = true
  }
})

function moveSelection(delta: number): void {
  const len = entries.value.length
  if (!len) return
  selectedIndex.value = (selectedIndex.value + delta + len) % len
  void nextTick(scrollActiveIntoView)
}

function runEntry(entry: PaletteEntry): void {
  handleClose(!entry.navigates)
  entry.action()
}

function executeSelected(): void {
  const target = entries.value[selectedIndex.value]
  if (target) runEntry(target)
}

function handleGlobalShortcut(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    toggleCommandPalette()
  } else if (event.key === 'Escape' && commandPaletteOpen.value) {
    event.preventDefault()
    handleClose(true)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalShortcut)
})

onBeforeUnmount(() => {
  setBackgroundInert(false)
  window.removeEventListener('keydown', handleGlobalShortcut)
})
</script>

<style scoped>
.cmd-fade-enter-active,
.cmd-fade-leave-active {
  transition: opacity var(--duration-fast) var(--ease-standard);
}

.cmd-fade-enter-from,
.cmd-fade-leave-to {
  opacity: 0;
}
</style>
