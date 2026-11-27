<template>
  <div class="lg-canvas-backdrop spatial-cockpit-root relative flex min-h-screen items-center justify-center overflow-hidden p-4 transition-colors duration-300 sm:p-6">
    <!-- L0 Living Spatial Stage: Topographical Grid + Optical Aurora + 3D LiDAR Point Cloud -->
    <div v-if="!liteMode" class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="spatial-topo-grid absolute inset-0"></div>
      <div
        class="lg-aurora-orb lg-orb-1 absolute -left-24 -top-24 h-[36rem] w-[36rem] rounded-full blur-[115px] transition-colors duration-500"
      ></div>
      <div
        class="lg-aurora-orb lg-orb-2 absolute -bottom-28 -right-24 h-[36rem] w-[36rem] rounded-full blur-[115px] transition-colors duration-500"
        style="animation-delay: -6s"
      ></div>
      <div
        class="lg-aurora-orb lg-orb-3 absolute left-1/3 top-1/3 h-[28rem] w-[28rem] rounded-full opacity-70 blur-[130px] transition-colors duration-500"
        style="animation-delay: -11s"
      ></div>

      <LidarPointCloudCanvas v-if="lidarBgEnabled" variant="auth" :show-boxes="true" />

      <div
        class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.02)_52%,rgba(15,23,42,0.06)_100%)] dark:bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.16)_0%,rgba(0,0,0,0.06)_55%,rgba(0,0,0,0.54)_100%)]"
      ></div>
    </div>

    <!-- Floating Liquid Glass Optical Control Center -->
    <div class="fixed right-5 top-5 z-20 flex items-center gap-2">
      <LiquidGlassSurface variant="pill" :interactive="false" class="overflow-visible px-2 py-1.5">
        <div class="flex items-center gap-1.5">
          <LiquidGlassControlCenter :show-workspace-controls="false" />
          <LocaleSwitcher />
        </div>
      </LiquidGlassSurface>
    </div>

    <!-- Wide Asymmetric Split visionOS Spatial Auth Portal -->
    <div class="relative z-10 w-full max-w-md lg:max-w-4xl">
      <div class="grid items-stretch gap-6 lg:grid-cols-12">
        <!-- Left 5 Cols (Desktop): Spatial Identity & ASPRS Telemetry Wing -->
        <LiquidGlassSurface
          variant="sheet"
          tone="elevated"
          :interactive="true"
          class="relative hidden flex-col justify-between p-8 lg:col-span-5 lg:flex"
        >
          <!-- Corner Calibration Ticks -->
          <span class="pointer-events-none absolute left-4 top-4 h-3 w-3 border-l border-t border-primary-400/55"></span>
          <span class="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r border-primary-400/55"></span>

          <div class="space-y-6">
            <div class="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-primary-600 dark:text-primary-300">
              <span class="inline-flex items-center gap-2">
                <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-400"></span>
                <span>{{ st('liquidGlassTag') }}</span>
              </span>
              <span class="opacity-65">ASPRS-3D</span>
            </div>

            <template v-if="settingsLoaded">
              <div class="inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white/75 p-2 shadow-md ring-1 ring-white/85 dark:bg-white/[0.08] dark:ring-white/22">
                <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                <LidarBrandMark v-else />
              </div>
              <div>
                <p class="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-300">
                  {{ st('badge') }}
                </p>
                <h1 class="lg-hero-title text-4xl font-bold tracking-[-0.04em]">
                  {{ siteName }}
                </h1>
                <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                  {{ siteSubtitle }}
                </p>
              </div>
            </template>
          </div>

          <div class="mt-10 space-y-3 border-t border-black/5 pt-6 dark:border-white/10">
            <div class="flex flex-wrap gap-1.5">
              <span class="rounded-full bg-white/55 px-2.5 py-1 font-mono text-[10px] text-slate-700 ring-1 ring-white/70 dark:bg-white/[0.08] dark:text-dark-200 dark:ring-white/12">C2 {{ st('classes.ground') }}</span>
              <span class="rounded-full bg-white/55 px-2.5 py-1 font-mono text-[10px] text-slate-700 ring-1 ring-white/70 dark:bg-white/[0.08] dark:text-dark-200 dark:ring-white/12">C11 {{ st('classes.road') }}</span>
              <span class="rounded-full bg-white/55 px-2.5 py-1 font-mono text-[10px] text-slate-700 ring-1 ring-white/70 dark:bg-white/[0.08] dark:text-dark-200 dark:ring-white/12">C6 {{ st('classes.building') }}</span>
              <span class="rounded-full bg-white/55 px-2.5 py-1 font-mono text-[10px] text-slate-700 ring-1 ring-white/70 dark:bg-white/[0.08] dark:text-dark-200 dark:ring-white/12">C5 {{ st('classes.vegetation') }}</span>
              <span class="rounded-full bg-white/55 px-2.5 py-1 font-mono text-[10px] text-slate-700 ring-1 ring-white/70 dark:bg-white/[0.08] dark:text-dark-200 dark:ring-white/12">C7 {{ st('classes.vehicle') }}</span>
            </div>
            <p class="font-mono text-[11px] text-slate-500 dark:text-dark-400">
              &copy; {{ currentYear }} {{ siteName }} · Optical Glass OS
            </p>
          </div>
        </LiquidGlassSurface>

        <!-- Mobile Brand Header -->
        <div class="mb-2 text-center lg:hidden">
          <template v-if="settingsLoaded">
            <div class="mb-3 inline-block">
              <LiquidGlassSurface variant="chip" :interactive="true" class="p-2">
                <div class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full p-1">
                  <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                  <LidarBrandMark v-else />
                </div>
              </LiquidGlassSurface>
            </div>
            <h1 class="lg-hero-title mb-1 text-3xl font-bold tracking-[-0.03em]">
              {{ siteName }}
            </h1>
            <p class="text-sm text-slate-600 dark:text-dark-200">
              {{ siteSubtitle }}
            </p>
          </template>
        </div>

        <!-- Right 7 Cols: Refractive Liquid Glass Auth Form Sheet -->
        <div class="flex flex-col justify-center lg:col-span-7">
          <LiquidGlassSurface variant="sheet" tone="elevated" :interactive="true" class="p-8 sm:p-10">
            <slot />
          </LiquidGlassSurface>

          <div class="mt-5 text-center text-sm">
            <slot name="footer" />
          </div>
        </div>
      </div>

      <!-- Mobile Copyright -->
      <div class="mt-6 text-center font-mono text-xs text-slate-500 dark:text-dark-400 lg:hidden">
        &copy; {{ currentYear }} {{ siteName }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAppStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import LiquidGlassControlCenter from '../../../components/LiquidGlassControlCenter.vue'
import LiquidGlassSurface from '../../../components/LiquidGlassSurface.vue'
import LidarBrandMark from '../../../components/LidarBrandMark.vue'
import LidarPointCloudCanvas from '../../../components/LidarPointCloudCanvas.vue'
import { useLidarBackground } from '../../../composables/useLidarBackground'
import { usePerformanceMode } from '../../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../../locales'

const { st } = useSpatialI18n()
const appStore = useAppStore()
const { lidarBgEnabled } = useLidarBackground()
const { liteMode } = usePerformanceMode()

const siteName = computed(() => appStore.siteName || 'Sub2API')
const siteLogo = computed(() => sanitizeUrl(appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true }))
const siteSubtitle = computed(() => appStore.cachedPublicSettings?.site_subtitle || 'Subscription to API Conversion Platform')
const settingsLoaded = computed(() => appStore.publicSettingsLoaded)
const currentYear = computed(() => new Date().getFullYear())

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (
    savedTheme === 'dark' ||
    (!savedTheme && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  ) {
    document.documentElement.classList.add('dark')
  }
  appStore.fetchPublicSettings()
})
</script>
