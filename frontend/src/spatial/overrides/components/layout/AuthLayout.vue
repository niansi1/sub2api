<template>
  <div class="lg-canvas-backdrop relative flex min-h-screen flex-col justify-center overflow-x-clip p-4 sm:p-6">
    <!-- L0 Architectural Canvas: Precision Optical Dot-Matrix + Sculpted Caustic Light Wells -->
    <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div class="spatial-dot-grid absolute inset-0"></div>
      <template v-if="!liteMode && lidarBgEnabled">
        <div
          class="lg-aurora-orb lg-orb-1 absolute -left-24 -top-24 h-[34rem] w-[34rem] rounded-full blur-[120px] transition-colors duration-500"
        ></div>
        <div
          class="lg-aurora-orb lg-orb-2 absolute -bottom-24 -right-16 h-[36rem] w-[36rem] rounded-full blur-[130px] transition-colors duration-500"
          style="animation-delay: -5s"
        ></div>
        <div
          class="lg-aurora-orb lg-orb-3 absolute left-1/3 top-1/3 h-[26rem] w-[26rem] rounded-full opacity-65 blur-[135px] transition-colors duration-500"
          style="animation-delay: -10s"
        ></div>
      </template>
    </div>

    <!-- Floating Top Liquid Glass Control Bar -->
    <div class="relative z-20 mx-auto mb-6 flex w-full max-w-5xl items-center justify-between gap-2">
      <LiquidGlassSurface variant="pill" :interactive="true" class="px-3 py-1.5">
        <router-link to="/" class="flex items-center gap-2 transition-opacity hover:opacity-85">
          <span class="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full">
            <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
            <PrismBrandMark v-else />
          </span>
          <span class="max-w-[140px] truncate text-xs font-semibold tracking-tight text-slate-900 dark:text-white">
            {{ siteName }}
          </span>
        </router-link>
      </LiquidGlassSurface>

      <LiquidGlassSurface variant="pill" :interactive="false" class="overflow-visible px-2 py-1">
        <div class="flex items-center gap-1">
          <LiquidGlassControlCenter :show-workspace-controls="false" />
          <LocaleSwitcher />
          <button
            type="button"
            data-testid="auth-theme-toggle"
            @click="toggleTheme"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            :aria-label="isDark ? t('home.switchToLight') : t('home.switchToDark')"
          >
            <Icon v-if="isDark" name="sun" size="sm" />
            <Icon v-else name="moon" size="sm" />
          </button>
        </div>
      </LiquidGlassSurface>
    </div>

    <!-- Asymmetric 12-Col Architectural Auth Atelier -->
    <div class="relative z-10 mx-auto w-full max-w-5xl">
      <div class="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <!-- Left 5 Cols: Sculpted Liquid Glass Gateway Monolith (Desktop) -->
        <LiquidGlassSurface
          variant="sheet"
          :interactive="true"
          class="hidden flex-col justify-between p-8 lg:col-span-5 lg:flex"
        >
          <div>
            <template v-if="settingsLoaded">
              <div class="mb-7 inline-block">
                <div
                  class="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white/85 p-2 shadow-sm ring-1 ring-white/90 dark:bg-white/10 dark:ring-white/20"
                >
                  <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                  <PrismBrandMark v-else />
                </div>
              </div>

              <div class="space-y-3">
                <span
                  class="inline-flex items-center gap-2 rounded-full bg-primary-500/12 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-700 ring-1 ring-primary-500/25 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-400/30"
                >
                  <span class="h-1.5 w-1.5 rounded-full bg-primary-500"></span>
                  <span>{{ st('prism.authCardEyebrow') }}</span>
                </span>
                <h1 class="lg-hero-title text-3xl font-extrabold leading-tight tracking-[-0.035em] xl:text-4xl">
                  {{ siteName }}
                </h1>
                <p class="text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                  {{ siteSubtitle }}
                </p>
              </div>
            </template>

            <!-- Product-Authentic Optical Capability Highlights -->
            <div class="mt-8 space-y-2.5">
              <div
                v-for="item in highlights"
                :key="item.label"
                class="flex items-center gap-3 rounded-2xl border border-black/[0.05] bg-white/55 px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.04]"
              >
                <span
                  class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary-500/12 text-primary-600 dark:bg-primary-400/15 dark:text-primary-200"
                >
                  <Icon :name="item.icon" size="xs" />
                </span>
                <span class="text-xs font-medium text-slate-800 dark:text-dark-100">
                  {{ item.label }}
                </span>
              </div>
            </div>
          </div>

          <!-- Supported Model Ecosystem Footer -->
          <div class="mt-8 space-y-3 border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
            <div class="flex flex-wrap items-center gap-2">
              <span
                v-for="provider in providers"
                :key="provider.id"
                class="inline-flex items-center gap-1.5 rounded-full bg-white/65 px-2.5 py-1 text-[11px] font-medium text-slate-700 ring-1 ring-black/[0.05] dark:bg-white/[0.07] dark:text-dark-100 dark:ring-white/12"
              >
                <ProviderGlyph :provider="provider.id" size="sm" />
                <span>{{ provider.label }}</span>
              </span>
            </div>
            <p class="font-mono text-[11px] text-slate-500 dark:text-dark-400">
              &copy; {{ currentYear }} {{ siteName }}
            </p>
          </div>
        </LiquidGlassSurface>

        <!-- Mobile Brand Header -->
        <div class="mb-1 text-center lg:hidden">
          <template v-if="settingsLoaded">
            <div class="mb-3 inline-block">
              <LiquidGlassSurface variant="chip" :interactive="true" class="p-2">
                <div class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full p-1">
                  <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                  <PrismBrandMark v-else />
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

        <!-- Right 7 Cols: Refractive Liquid Glass Auth Sheet -->
        <div class="flex flex-col justify-center lg:col-span-7">
          <LiquidGlassSurface variant="sheet" tone="elevated" :interactive="true" class="p-7 sm:p-10">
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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import LiquidGlassControlCenter from '../../../components/LiquidGlassControlCenter.vue'
import LiquidGlassSurface from '../../../components/LiquidGlassSurface.vue'
import PrismBrandMark from '../../../components/PrismBrandMark.vue'
import ProviderGlyph from '../../../components/ProviderGlyph.vue'
import { useLidarBackground } from '../../../composables/useLidarBackground'
import { usePerformanceMode } from '../../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../../locales'

const { t } = useI18n()
const { st } = useSpatialI18n()
const appStore = useAppStore()
const { lidarBgEnabled } = useLidarBackground()
const { liteMode } = usePerformanceMode()

const siteName = computed(() => appStore.siteName || 'Sub2API')
const siteLogo = computed(() =>
  sanitizeUrl(appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true })
)
const siteSubtitle = computed(
  () => appStore.cachedPublicSettings?.site_subtitle || 'AI API Gateway Platform'
)
const settingsLoaded = computed(() => appStore.publicSettingsLoaded)
const currentYear = computed(() => new Date().getFullYear())
const isDark = ref(
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
)

let themeObserver: MutationObserver | null = null

function toggleTheme() {
  const html = document.documentElement
  html.classList.add('theme-switching')
  const nextDark = !html.classList.contains('dark')
  html.classList.toggle('dark', nextDark)
  isDark.value = nextDark
  localStorage.setItem('theme', nextDark ? 'dark' : 'light')
  void html.offsetWidth
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      html.classList.remove('theme-switching')
    })
  })
}

const highlights = computed(() => [
  { icon: 'swap' as const, label: t('home.tags.subscriptionToApi') },
  { icon: 'shield' as const, label: t('home.tags.stickySession') },
  { icon: 'chart' as const, label: t('home.tags.realtimeBilling') }
])

const providers = [
  { id: 'claude' as const, label: 'Claude' },
  { id: 'gpt' as const, label: 'GPT' },
  { id: 'gemini' as const, label: 'Gemini' },
  { id: 'antigravity' as const, label: 'Antigravity' }
]

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'light') {
    document.documentElement.classList.remove('dark')
  } else if (
    savedTheme === 'dark' ||
    (!savedTheme &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  ) {
    document.documentElement.classList.add('dark')
  }
  isDark.value = document.documentElement.classList.contains('dark')

  if (typeof MutationObserver !== 'undefined') {
    themeObserver = new MutationObserver(() => {
      isDark.value = document.documentElement.classList.contains('dark')
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
  }

  appStore.fetchPublicSettings()
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
})
</script>
