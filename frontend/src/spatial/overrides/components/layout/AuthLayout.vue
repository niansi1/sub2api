<template>
  <div class="lg-canvas-backdrop relative flex min-h-screen flex-col justify-center overflow-x-clip p-4 sm:p-6">
    <!-- L0 Architectural Canvas -->
    <SpatialStageBackdrop variant="auth" />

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
            @click="toggleColorMode"
            class="sp-focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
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
        <!-- Left 5 Cols: Sculpted Gateway Monolith + Subtle 1px OCULI Architectural Crosshair Frame (Desktop) -->
        <div class="sp-auth-draft-frame relative hidden lg:col-span-5 lg:flex">
          <span class="sp-crosshair sp-crosshair--tl" aria-hidden="true"></span>
          <span class="sp-crosshair sp-crosshair--tr" aria-hidden="true"></span>
          <span class="sp-crosshair sp-crosshair--bl" aria-hidden="true"></span>
          <span class="sp-crosshair sp-crosshair--br" aria-hidden="true"></span>

          <LiquidGlassSurface
            variant="sheet"
            :interactive="true"
            class="sp-auth-monolith flex h-full w-full flex-col p-8"
          >
            <div>
              <template v-if="settingsLoaded">
                <!-- Single-layer logo medallion (zero nested LiquidGlassSurface) -->
                <div class="mb-7 inline-block">
                  <div
                    class="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white/85 p-2 shadow-sm ring-1 ring-white/90 dark:bg-white/10 dark:ring-white/20"
                  >
                    <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                    <PrismBrandMark v-else />
                  </div>
                </div>

                <div class="space-y-3">
                  <SpatialStatusPill
                    data-testid="auth-gateway-pill"
                    tone="info"
                    size="xs"
                    :pulse="true"
                    mono
                    :label="st('home.auth.eyebrow')"
                  />
                  <h1 class="lg-hero-title pb-1.5 text-3xl font-extrabold leading-[1.2] tracking-[-0.035em] xl:text-4xl">
                    {{ siteName }}
                  </h1>
                  <p class="text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                    {{ siteSubtitle }}
                  </p>
                </div>
              </template>

              <!-- Product-Authentic HUBU304Lidar Capability Highlights -->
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
                {{ siteName }} · {{ st('home.footer.internalNotice') }}
              </p>
            </div>
          </LiquidGlassSurface>
        </div>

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
            <div class="mb-2 flex justify-center">
              <SpatialStatusPill
                tone="info"
                size="xs"
                :pulse="true"
                mono
                :label="st('home.auth.eyebrow')"
              />
            </div>
            <h1 class="lg-hero-title mb-1 pb-1.5 text-3xl font-bold leading-[1.2] tracking-[-0.03em]">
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

      <!-- Mobile Footer Notice -->
      <div class="mt-6 text-center font-mono text-xs text-slate-500 dark:text-dark-400 lg:hidden">
        {{ siteName }} · {{ st('home.footer.internalNotice') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import LiquidGlassControlCenter from '../../../components/LiquidGlassControlCenter.vue'
import LiquidGlassSurface from '../../../components/LiquidGlassSurface.vue'
import PrismBrandMark from '../../../components/PrismBrandMark.vue'
import ProviderGlyph from '../../../components/ProviderGlyph.vue'
import SpatialStageBackdrop from '../../../components/SpatialStageBackdrop.vue'
import { SpatialStatusPill } from '../../../components/primitives'
import { initColorMode, useColorMode } from '../../../composables/useColorMode'
import { useSpatialI18n } from '../../../locales'

const { t } = useI18n()
const { st } = useSpatialI18n()
const appStore = useAppStore()
const { isDark, toggleColorMode } = useColorMode()

const siteName = computed(
  () => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'HUBU304Lidar'
)
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true
  })
)
const siteSubtitle = computed(
  () => appStore.cachedPublicSettings?.site_subtitle || st('home.defaultSubtitle')
)
const settingsLoaded = computed(() => appStore.publicSettingsLoaded)

const highlights = computed(() => [
  { icon: 'beaker' as const, label: st('home.tags.internalResearch') },
  { icon: 'swap' as const, label: st('home.tags.unifiedProtocol') },
  { icon: 'shield' as const, label: st('home.tags.memberQuota') }
])

const providers = [
  { id: 'claude' as const, label: 'Claude' },
  { id: 'gpt' as const, label: 'GPT' },
  { id: 'gemini' as const, label: 'Gemini' },
  { id: 'antigravity' as const, label: 'Antigravity' }
]

onMounted(() => {
  initColorMode()
  appStore.fetchPublicSettings()
})
</script>

<style>
/* Ensure the left brand monolith distributes top identity and bottom ecosystem footer cleanly */
.sp-auth-monolith > .relative {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: space-between;
}

/* Subtle 1px OCULI architectural crosshair drafting frame around the left brand stage */
.sp-auth-draft-frame {
  padding: 6px;
}

.sp-auth-draft-frame::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: calc(var(--radius-surface) + 6px);
  border: 1px solid var(--sp-hairline);
  pointer-events: none;
}

.sp-auth-draft-frame .sp-crosshair {
  position: absolute;
  width: 11px;
  height: 11px;
  pointer-events: none;
  z-index: 2;
}

.sp-auth-draft-frame .sp-crosshair::before,
.sp-auth-draft-frame .sp-crosshair::after {
  content: '';
  position: absolute;
  background: rgb(var(--lg-accent-rgb) / 0.52);
}

.sp-auth-draft-frame .sp-crosshair::before {
  left: 0;
  top: 5px;
  width: 11px;
  height: 1px;
}

.sp-auth-draft-frame .sp-crosshair::after {
  top: 0;
  left: 5px;
  width: 1px;
  height: 11px;
}

.sp-auth-draft-frame .sp-crosshair--tl {
  top: -5px;
  left: -5px;
}

.sp-auth-draft-frame .sp-crosshair--tr {
  top: -5px;
  right: -5px;
}

.sp-auth-draft-frame .sp-crosshair--bl {
  bottom: -5px;
  left: -5px;
}

.sp-auth-draft-frame .sp-crosshair--br {
  bottom: -5px;
  right: -5px;
}

html[data-ui-effects='lite'] .sp-auth-draft-frame::before,
html.ui-lite-mode .sp-auth-draft-frame::before {
  border-color: var(--lite-border);
}

html[data-ui-effects='lite'] .sp-auth-draft-frame .sp-crosshair::before,
html[data-ui-effects='lite'] .sp-auth-draft-frame .sp-crosshair::after,
html.ui-lite-mode .sp-auth-draft-frame .sp-crosshair::before,
html.ui-lite-mode .sp-auth-draft-frame .sp-crosshair::after {
  background: var(--lite-border-strong);
}

@media (forced-colors: active) {
  .sp-auth-draft-frame::before {
    border-color: CanvasText;
  }

  .sp-auth-draft-frame .sp-crosshair::before,
  .sp-auth-draft-frame .sp-crosshair::after {
    background: CanvasText;
  }
}
</style>
