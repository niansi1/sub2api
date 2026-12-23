<template>
  <nav
    v-if="dockItems.length > 0"
    data-testid="liquid-glass-dock"
    class="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-3 print:hidden"
    style="bottom: calc(0.875rem + env(safe-area-inset-bottom, 0px))"
    :aria-label="st('nav.dockNav')"
  >
    <LiquidGlassSurface
      variant="pill"
      tone="elevated"
      :interactive="!liteMode"
      class="pointer-events-auto max-w-full px-1.5 py-1.5"
    >
      <div ref="trackRef" class="relative flex items-center gap-0.5 sm:gap-1">
        <!-- Fluid Sliding Active Glass Droplet -->
        <span
          v-show="indicatorVisible && !liteMode"
          class="lg-sliding-indicator"
          :style="indicatorStyle"
          aria-hidden="true"
        ></span>

        <router-link
          v-for="(item, idx) in dockItems"
          :key="item.path"
          :ref="(el) => setItemRef(el, idx)"
          :to="item.path"
          class="sp-focus-ring group relative z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200"
          :class="[
            !liteMode && 'hover:-translate-y-0.5',
            isPathActive(item.path)
              ? liteMode
                ? 'bg-primary-500/15 text-primary-700 ring-1 ring-primary-500/30 dark:bg-primary-400/20 dark:text-white dark:ring-primary-400/35'
                : 'text-slate-950 dark:text-white'
              : 'text-slate-600 hover:text-slate-950 dark:text-dark-200 dark:hover:text-white'
          ]"
          :aria-current="isPathActive(item.path) ? 'page' : undefined"
          :title="item.label"
        >
          <Icon
            :name="(item.iconName as any)"
            size="sm"
            class="shrink-0 transition-transform duration-200"
            :class="[
              !liteMode && 'group-hover:scale-110',
              isPathActive(item.path) ? 'text-primary-600 dark:text-primary-300' : 'opacity-80'
            ]"
          />
          <span class="hidden max-w-[92px] truncate md:inline">{{ item.label }}</span>
        </router-link>

        <!-- Vertical Hairline -->
        <span class="mx-1 h-5 w-px bg-black/10 dark:bg-white/15" aria-hidden="true"></span>

        <!-- Quick Spotlight Command Palette Capsule -->
        <button
          type="button"
          @click="openCommandPalette"
          class="sp-focus-ring relative z-10 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 font-mono text-[11px] font-semibold text-slate-600 transition-all hover:bg-black/5 hover:text-slate-950 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
          :class="!liteMode && 'hover:-translate-y-0.5'"
          :title="st('cmd.openHint')"
          :aria-label="st('cmd.openHint')"
        >
          <Icon name="search" size="xs" />
          <kbd class="sp-kbd hidden sm:inline-flex">{{ commandShortcutLabel }}</kbd>
        </button>
      </div>
    </LiquidGlassSurface>
  </nav>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '@/components/icons/Icon.vue'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import { usePerformanceMode } from '../composables/usePerformanceMode'
import { useCommandPalette, useSpatialNavigation, type SpatialNavLink } from '../composables/useSpatialNavigation'
import { useShellLocales } from '../locales/slices/shell'

const route = useRoute()
const { st, commandShortcutLabel } = useShellLocales()
const { liteMode } = usePerformanceMode()
const { navDomains, isPathActive } = useSpatialNavigation()
const { openCommandPalette } = useCommandPalette()

const dockItems = computed<SpatialNavLink[]>(() => {
  const picked: SpatialNavLink[] = []
  const seen = new Set<string>()
  for (const domain of navDomains.value) {
    const primary = domain.items[0]
    if (primary && !seen.has(primary.path)) {
      seen.add(primary.path)
      picked.push(primary)
    }
    if (picked.length >= 5) break
  }
  return picked
})

const trackRef = ref<HTMLElement | null>(null)
const itemEls = ref<Array<HTMLElement | null>>([])
const indicatorLeft = ref(0)
const indicatorWidth = ref(0)
const indicatorVisible = ref(false)
let resizeObserver: ResizeObserver | null = null
let unmounted = false

function setItemRef(el: Element | ComponentPublicInstance | null, idx: number) {
  if (!el) {
    itemEls.value[idx] = null
    return
  }
  itemEls.value[idx] = '$el' in el ? (el.$el as HTMLElement) : (el as HTMLElement)
}

const indicatorStyle = computed(() => ({
  width: `${indicatorWidth.value}px`,
  transform: `translateX(${indicatorLeft.value}px)`
}))

function updateIndicator() {
  if (unmounted || liteMode.value) {
    indicatorVisible.value = false
    return
  }
  const activeIdx = dockItems.value.findIndex((item) => isPathActive(item.path))
  const el = activeIdx >= 0 ? itemEls.value[activeIdx] : null
  if (!el || !trackRef.value) {
    indicatorVisible.value = false
    return
  }
  indicatorLeft.value = el.offsetLeft
  indicatorWidth.value = el.offsetWidth
  indicatorVisible.value = indicatorWidth.value > 0
}

watch(
  () => [route.path, dockItems.value.length, liteMode.value],
  () => {
    void nextTick(updateIndicator)
  },
  { immediate: true }
)

onMounted(() => {
  void nextTick(updateIndicator)
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(updateIndicator)
  }
  if (typeof ResizeObserver !== 'undefined' && trackRef.value) {
    resizeObserver = new ResizeObserver(() => updateIndicator())
    resizeObserver.observe(trackRef.value)
  }
  window.addEventListener('resize', updateIndicator, { passive: true })
})

onBeforeUnmount(() => {
  unmounted = true
  resizeObserver?.disconnect()
  window.removeEventListener('resize', updateIndicator)
})
</script>
