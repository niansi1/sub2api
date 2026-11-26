<template>
  <Teleport to="body">
    <transition name="cmd-fade">
      <div
        v-if="commandPaletteOpen"
        class="fixed inset-0 z-[70] flex items-start justify-center bg-slate-950/45 px-4 pt-[12vh] backdrop-blur-md dark:bg-black/65"
        @click.self="closeCommandPalette"
      >
        <div class="w-full max-w-xl" role="dialog" aria-modal="true" :aria-label="t('home.lidar.cmd.title')">
          <LiquidGlassSurface variant="sheet" :interactive="false" class="lg-popover-glass overflow-hidden">
            <!-- Search Input Header -->
            <div class="flex items-center gap-3 border-b border-black/8 px-4 py-3.5 dark:border-white/12">
              <Icon name="search" size="md" class="shrink-0 text-primary-500 dark:text-primary-300" />
              <input
                ref="inputRef"
                v-model="query"
                type="text"
                class="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-dark-400"
                :placeholder="t('home.lidar.cmd.placeholder')"
                @keydown.down.prevent="moveSelection(1)"
                @keydown.up.prevent="moveSelection(-1)"
                @keydown.enter.prevent="executeSelected"
                @keydown.esc.prevent="closeCommandPalette"
              />
              <kbd
                class="shrink-0 rounded-lg bg-black/5 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:bg-white/10 dark:text-dark-300"
              >
                ESC
              </kbd>
            </div>

            <!-- Results List -->
            <div class="max-h-[54vh] overflow-y-auto p-2.5">
              <div v-if="entries.length === 0" class="py-10 text-center">
                <p class="font-mono text-xs uppercase tracking-widest text-slate-400 dark:text-dark-400">
                  {{ t('home.lidar.cmd.empty') }}
                </p>
              </div>

              <div v-else class="space-y-1">
                <template v-for="(entry, idx) in entries" :key="entry.id">
                  <div
                    v-if="idx === 0 || entries[idx - 1].group !== entry.group"
                    class="px-3 pb-1 pt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-dark-400"
                  >
                    {{ entry.group }}
                  </div>
                  <button
                    type="button"
                    @click="runEntry(entry)"
                    @mouseenter="selectedIndex = idx"
                    class="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all"
                    :class="
                      selectedIndex === idx
                        ? 'bg-primary-500/15 text-primary-800 ring-1 ring-primary-500/30 dark:bg-primary-400/20 dark:text-white dark:ring-primary-400/35'
                        : 'text-slate-700 hover:bg-black/[0.04] dark:text-dark-100 dark:hover:bg-white/[0.06]'
                    "
                  >
                    <span
                      class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/75 text-primary-600 ring-1 ring-black/5 dark:bg-white/[0.07] dark:text-primary-300 dark:ring-white/10"
                    >
                      <Icon :name="(entry.iconName as any)" size="sm" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-sm font-medium">{{ entry.label }}</span>
                      <span class="block truncate font-mono text-[10px] opacity-60">{{ entry.hint }}</span>
                    </span>
                    <span
                      v-if="selectedIndex === idx"
                      class="shrink-0 rounded-md bg-primary-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-700 dark:bg-primary-400/25 dark:text-primary-200"
                    >
                      ↵
                    </span>
                  </button>
                </template>
              </div>
            </div>

            <!-- Footer Keycap Legend -->
            <div class="flex items-center justify-between border-t border-black/8 bg-black/[0.02] px-4 py-2 font-mono text-[10px] text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-dark-400">
              <span>SPATIAL COMMAND // LIDAR OS</span>
              <div class="flex items-center gap-3">
                <span>↑↓ {{ t('home.lidar.cmd.navigate') }}</span>
                <span>↵ {{ t('home.lidar.cmd.select') }}</span>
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
import { useCommandPalette, useSpatialNavigation } from '@/composables/useSpatialNavigation'
import { useColorTheme } from '@/composables/useColorTheme'
import { useLidarBackground } from '@/composables/useLidarBackground'
import { useLayoutMode } from '@/composables/useLayoutMode'
import LiquidGlassSurface from '@/components/common/LiquidGlassSurface.vue'
import Icon from '@/components/icons/Icon.vue'

interface PaletteEntry {
  id: string
  group: string
  label: string
  hint: string
  iconName: string
  searchText: string
  action: () => void
}

const router = useRouter()
const { t } = useI18n()
const { commandPaletteOpen, closeCommandPalette, toggleCommandPalette } = useCommandPalette()
const { flatNavItems } = useSpatialNavigation()
const { setColorTheme } = useColorTheme()
const { lidarBgEnabled, toggleLidarBg } = useLidarBackground()
const { layoutMode, toggleLayoutMode } = useLayoutMode()

const inputRef = ref<HTMLInputElement | null>(null)
const query = ref('')
const selectedIndex = ref(0)

const allEntries = computed<PaletteEntry[]>(() => {
  const navGroup = t('home.lidar.cmd.groupRoutes')
  const actionGroup = t('home.lidar.cmd.groupActions')

  const routeEntries: PaletteEntry[] = flatNavItems.value.map((item) => ({
    id: `route:${item.path}`,
    group: navGroup,
    label: item.label,
    hint: `${item.domainLabel} · ${item.path}`,
    iconName: item.iconName,
    searchText: `${item.label} ${item.domainLabel} ${item.path} ${item.keywords ?? ''}`.toLowerCase(),
    action: () => {
      void router.push(item.path)
    }
  }))

  const actionEntries: PaletteEntry[] = [
    {
      id: 'act:theme-astral',
      group: actionGroup,
      label: t('home.lidar.themes.astral'),
      hint: 'PALETTE // ASTRAL IRIS',
      iconName: 'sparkles',
      searchText: 'astral iris plasma theme palette 靛紫 配色 主题',
      action: () => setColorTheme('astral')
    },
    {
      id: 'act:theme-magma',
      group: actionGroup,
      label: t('home.lidar.themes.magma'),
      hint: 'PALETTE // SOLAR MAGMA',
      iconName: 'sparkles',
      searchText: 'magma amber thermal theme palette 熔岩 琥珀 配色 主题',
      action: () => setColorTheme('magma')
    },
    {
      id: 'act:theme-glacier',
      group: actionGroup,
      label: t('home.lidar.themes.glacier'),
      hint: 'PALETTE // ALPINE GLACIER',
      iconName: 'sparkles',
      searchText: 'glacier azure ice theme palette 极光 青岚 配色 主题',
      action: () => setColorTheme('glacier')
    },
    {
      id: 'act:dark-light',
      group: actionGroup,
      label: `${t('nav.lightMode')} / ${t('nav.darkMode')}`,
      hint: 'APPEARANCE // TOGGLE DARK MODE',
      iconName: 'sun',
      searchText: 'dark light mode appearance 深色 浅色 外观 切换',
      action: () => {
        const root = document.documentElement
        root.classList.add('theme-switching')
        const next = !root.classList.contains('dark')
        root.classList.toggle('dark', next)
        localStorage.setItem('theme', next ? 'dark' : 'light')
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => root.classList.remove('theme-switching'))
        })
      }
    },
    {
      id: 'act:lidar-bg',
      group: actionGroup,
      label: lidarBgEnabled.value ? t('home.lidar.toggleAmbientOn') : t('home.lidar.toggleAmbientOff'),
      hint: 'ENGINE // AMBIENT 3D LIDAR',
      iconName: 'globe',
      searchText: 'lidar point cloud background 点云 背景 特效',
      action: () => toggleLidarBg()
    },
    {
      id: 'act:layout-mode',
      group: actionGroup,
      label: layoutMode.value === 'island' ? t('home.lidar.layoutToSidebar') : t('home.lidar.layoutToIsland'),
      hint: 'LAYOUT // ISLAND ↔ SIDEBAR',
      iconName: 'swap',
      searchText: 'layout sidebar island dock 布局 侧边栏 导航岛',
      action: () => toggleLayoutMode()
    }
  ]

  return [...routeEntries, ...actionEntries]
})

const entries = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allEntries.value
  const tokens = q.split(/\s+/).filter(Boolean)
  return allEntries.value.filter((entry) => tokens.every((tok) => entry.searchText.includes(tok)))
})

watch(entries, () => {
  selectedIndex.value = 0
})

watch(commandPaletteOpen, (open) => {
  if (open) {
    query.value = ''
    selectedIndex.value = 0
    void nextTick(() => inputRef.value?.focus())
  }
})

function moveSelection(delta: number) {
  const len = entries.value.length
  if (!len) return
  selectedIndex.value = (selectedIndex.value + delta + len) % len
}

function runEntry(entry: PaletteEntry) {
  closeCommandPalette()
  entry.action()
}

function executeSelected() {
  const target = entries.value[selectedIndex.value]
  if (target) runEntry(target)
}

function handleGlobalShortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    toggleCommandPalette()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalShortcut)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalShortcut)
})
</script>

<style scoped>
.cmd-fade-enter-active,
.cmd-fade-leave-active {
  transition: opacity 0.18s ease;
}
.cmd-fade-enter-from,
.cmd-fade-leave-to {
  opacity: 0;
}
</style>
