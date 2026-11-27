<template>
  <div class="lg-canvas-backdrop spatial-cockpit-root min-h-screen transition-colors duration-300">
    <!-- L0 Living Spatial Stage: Topographical Precision Grid + Optical Aurora Wells + Ambient 3D LiDAR -->
    <div v-if="!liteMode" class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div class="spatial-topo-grid absolute inset-0"></div>
      <div
        class="lg-aurora-orb lg-orb-1 absolute -left-28 -top-28 h-[38rem] w-[38rem] rounded-full blur-[120px] transition-colors duration-500"
      ></div>
      <div
        class="lg-aurora-orb lg-orb-2 absolute -bottom-28 -right-12 h-[40rem] w-[40rem] rounded-full blur-[130px] transition-colors duration-500"
        style="animation-delay: -6s"
      ></div>
      <div
        class="lg-aurora-orb lg-orb-3 absolute right-1/4 top-1/3 h-[30rem] w-[30rem] rounded-full opacity-70 blur-[135px] transition-colors duration-500"
        style="animation-delay: -11s"
      ></div>
      <LidarPointCloudCanvas v-if="lidarBgEnabled" variant="ambient" :interactive="false" :show-boxes="false" />
    </div>

    <!-- Mobile Slide-Over Drawer (and optional desktop Sidebar fallback when layoutMode === 'sidebar') -->
    <AppSidebar />

    <!-- Main Spatial Viewport (no trapping z-index so sticky z-30 header floats above z-20 dock) -->
    <div
      class="relative min-h-screen transition-all duration-300"
      :class="
        layoutMode === 'island'
          ? 'w-full'
          : sidebarCollapsed
            ? 'lg:ml-[88px]'
            : 'lg:ml-[272px]'
      "
    >
      <!-- Floating 3-Island Liquid Glass Command Chrome (island mode) OR Classic Sidebar Header -->
      <AppHeader />

      <!-- Main Spatial Workspace Canvas -->
      <main
        class="relative z-10 mx-auto w-full px-3 pt-5 sm:px-5 md:pt-6 lg:px-8"
        :class="[
          layoutMode === 'island' ? 'max-w-[1480px]' : '',
          layoutMode === 'island' && dockVisible ? 'pb-24' : 'pb-10'
        ]"
      >
        <!-- Contextual Spatial Telemetry Ribbon -->
        <div
          v-if="layoutMode === 'island' && pageTitle"
          class="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-black/[0.06] pb-3.5 dark:border-white/[0.08]"
        >
          <div class="min-w-0">
            <div class="mb-1 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-300">
              <span class="h-1.5 w-1.5 rounded-full bg-primary-500 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
              <span>{{ currentSectorTag }}</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 class="text-xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-2xl">
                {{ pageTitle }}
              </h1>
              <p v-if="pageDescription" class="text-xs text-slate-600 dark:text-dark-300 sm:text-sm">
                {{ pageDescription }}
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="openCommandPalette"
            class="hidden items-center gap-2 rounded-full bg-white/45 px-3 py-1.5 font-mono text-[11px] text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-white/75 backdrop-blur-md transition-all hover:bg-white/75 hover:text-slate-950 dark:bg-white/[0.06] dark:text-dark-200 dark:ring-white/14 dark:hover:bg-white/12 dark:hover:text-white sm:inline-flex"
          >
            <span>{{ st('cmd.quickJump') }}</span>
            <kbd class="rounded bg-black/8 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-white/12">⌘K</kbd>
          </button>
        </div>

        <slot />
      </main>
    </div>

    <!-- Floating visionOS / macOS Tahoe Liquid Glass Bottom Quick-Dock -->
    <LiquidGlassDock v-if="layoutMode === 'island' && dockVisible" />

    <!-- Global Spotlight Liquid Glass Command Palette -->
    <CommandPalette />
  </div>
</template>

<script setup lang="ts">
import '@/styles/onboarding.css'
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAdminSettingsStore, useAppStore } from '@/stores'
import { useAuthStore } from '@/stores/auth'
import { useOnboardingTour } from '@/composables/useOnboardingTour'
import { useOnboardingStore } from '@/stores/onboarding'
import { resolveRouteMetaKeys } from '@/router/title'
import { resolveSiteBillingMode } from '@/utils/siteBillingMode'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import LidarPointCloudCanvas from '../../../components/LidarPointCloudCanvas.vue'
import CommandPalette from '../../../components/CommandPalette.vue'
import LiquidGlassDock from '../../../components/LiquidGlassDock.vue'
import { useLidarBackground } from '../../../composables/useLidarBackground'
import { usePerformanceMode } from '../../../composables/usePerformanceMode'
import { useLayoutMode } from '../../../composables/useLayoutMode'
import { useCommandPalette, useSpatialNavigation } from '../../../composables/useSpatialNavigation'
import { useSpatialI18n } from '../../../locales'

const route = useRoute()
const { t } = useI18n()
const { st } = useSpatialI18n()
const appStore = useAppStore()
const authStore = useAuthStore()
const adminSettingsStore = useAdminSettingsStore()
const { lidarBgEnabled } = useLidarBackground()
const { liteMode } = usePerformanceMode()
const { layoutMode, dockVisible } = useLayoutMode()
const { openCommandPalette } = useCommandPalette()
const { currentSectorTag } = useSpatialNavigation()

const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)
const isAdmin = computed(() => authStore.user?.role === 'admin')

const routeMetaKeys = computed(() =>
  resolveRouteMetaKeys(route, {
    billingMode: resolveSiteBillingMode(appStore.cachedPublicSettings)
  })
)

const pageTitle = computed(() => {
  if (route.name === 'CustomPage') {
    const id = route.params.id as string
    const publicItems = appStore.cachedPublicSettings?.custom_menu_items ?? []
    const menuItem =
      publicItems.find((item) => item.id === id) ??
      (authStore.isAdmin ? adminSettingsStore.customMenuItems.find((item) => item.id === id) : undefined)
    if (menuItem?.label) return menuItem.label
  }
  const titleKey = routeMetaKeys.value.titleKey
  if (titleKey) return t(titleKey)
  return (route.meta.title as string) || ''
})

const pageDescription = computed(() => {
  const descKey = routeMetaKeys.value.descriptionKey
  if (descKey) return t(descKey)
  return (route.meta.description as string) || ''
})

const { replayTour } = useOnboardingTour({
  storageKey: isAdmin.value ? 'admin_guide' : 'user_guide',
  autoStart: true
})

const onboardingStore = useOnboardingStore()

onMounted(() => {
  onboardingStore.setReplayCallback(replayTour)
})

defineExpose({ replayTour })
</script>
