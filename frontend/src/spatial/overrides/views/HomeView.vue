<template>
  <!-- Custom Home Content: Full Page Mode -->
  <div v-if="hasHomeContent" class="min-h-screen">
    <!-- iframe mode -->
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <!-- HTML mode - SECURITY: homeContent is admin-only setting, XSS risk is acceptable -->
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- Compact Home Page: Bespoke Liquid Glass & Dot-Matrix Edition -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="lg-canvas-backdrop relative flex min-h-screen flex-col overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-white"
  >
    <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div class="spatial-dot-grid absolute inset-0"></div>
      <template v-if="!liteMode && lidarBgEnabled">
        <div
          class="lg-aurora-orb lg-orb-1 absolute -left-24 -top-24 h-[30rem] w-[30rem] rounded-full blur-[120px] transition-colors duration-500"
        ></div>
        <div
          class="lg-aurora-orb lg-orb-2 absolute -bottom-24 -right-16 h-[32rem] w-[32rem] rounded-full blur-[130px] transition-colors duration-500"
          style="animation-delay: -6s"
        ></div>
      </template>
    </div>

    <header class="sticky top-4 z-30 px-4 sm:px-6">
      <div class="mx-auto max-w-5xl">
        <LiquidGlassSurface variant="pill" tone="elevated" :interactive="true" class="overflow-visible px-3 py-2 sm:px-4">
          <nav class="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div class="flex min-w-0 flex-1 items-center gap-2.5">
              <div
                class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                <PrismBrandMark v-else />
              </div>
              <span class="min-w-0 truncate text-sm font-semibold tracking-tight sm:text-base">{{ siteName }}</span>
            </div>

            <div class="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-1.5 sm:gap-2">
              <LiquidGlassControlCenter :show-workspace-controls="false" />
              <LocaleSwitcher />
              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
                :title="t('home.viewDocs')"
              >
                <Icon name="book" size="md" />
              </a>
              <router-link
                v-if="showModelPlazaEntry"
                to="/model-plaza"
                class="flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
                :title="t('nav.modelPlaza')"
              >
                <Icon name="grid" size="sm" />
                <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
              </router-link>
              <button
                type="button"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
                :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
                @click="toggleTheme"
              >
                <Icon v-if="isDark" name="sun" size="md" />
                <Icon v-else name="moon" size="md" />
              </button>
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                class="lg-pill-btn lg-pill-btn-primary shrink-0 px-4 py-1.5 text-xs"
              >
                {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
              </router-link>
            </div>
          </nav>
        </LiquidGlassSurface>
      </div>
    </header>

    <main class="relative z-10 flex min-w-0 flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <LiquidGlassSurface variant="sheet" tone="elevated" :interactive="true" class="w-full max-w-xl p-8 text-center sm:p-10">
        <div
          class="mx-auto mb-6 flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl bg-white/85 p-2.5 shadow-sm ring-1 ring-white/85 dark:bg-white/10 dark:ring-white/20"
        >
          <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
          <PrismBrandMark v-else />
        </div>
        <h1 class="[overflow-wrap:anywhere] text-3xl font-bold tracking-[-0.03em] md:text-4xl">{{ siteName }}</h1>
        <p class="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-slate-600 dark:text-dark-200 sm:text-base">
          {{ siteSubtitle }}
        </p>
        <router-link
          :to="isAuthenticated ? dashboardPath : '/login'"
          class="lg-pill-btn lg-pill-btn-primary mt-8 inline-flex px-6 py-2.5 text-sm"
        >
          <span>{{ isAuthenticated ? t('home.goToDashboard') : t('home.login') }}</span>
          <Icon name="arrowRight" size="sm" />
        </router-link>
      </LiquidGlassSurface>
    </main>

    <footer class="relative z-10 px-4 py-6 text-center font-mono text-xs text-slate-500 dark:text-dark-400">
      &copy; {{ currentYear }} {{ siteName }}
    </footer>
  </div>

  <!-- Default Home Page: Luminal Prism × Apple Liquid Glass Flagship Showcase -->
  <div
    v-else
    class="lg-canvas-backdrop relative flex min-h-screen flex-col overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-white"
  >
    <!-- L0 Architectural Canvas: Precision Optical Dot-Matrix + Sculpted Caustic Light Wells -->
    <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div class="spatial-dot-grid absolute inset-0"></div>
      <template v-if="!liteMode && lidarBgEnabled">
        <div
          class="lg-aurora-orb lg-orb-1 absolute -left-24 -top-28 h-[36rem] w-[36rem] rounded-full blur-[120px] transition-colors duration-500"
        ></div>
        <div
          class="lg-aurora-orb lg-orb-2 absolute -bottom-24 -right-20 h-[38rem] w-[38rem] rounded-full blur-[130px] transition-colors duration-500"
          style="animation-delay: -6s"
        ></div>
        <div
          class="lg-aurora-orb lg-orb-3 absolute left-1/3 top-1/3 h-[28rem] w-[28rem] rounded-full opacity-65 blur-[135px] transition-colors duration-500"
          style="animation-delay: -11s"
        ></div>
      </template>
    </div>

    <!-- Floating Apple Liquid Glass Dynamic Island Header -->
    <header class="sticky top-4 z-30 px-4 sm:px-6">
      <div class="mx-auto max-w-6xl">
        <LiquidGlassSurface variant="pill" tone="elevated" :interactive="true" class="overflow-visible px-2.5 py-2 sm:px-4">
          <nav class="flex items-center justify-between gap-2 sm:gap-3">
            <!-- Brand Prism Jewel -->
            <div class="flex min-w-0 items-center gap-2 pl-0.5 sm:gap-3 sm:pl-1">
              <div
                class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20 sm:h-9 sm:w-9"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                <PrismBrandMark v-else />
              </div>
              <div class="flex min-w-0 items-center gap-2">
                <span class="max-w-[92px] truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:max-w-none sm:text-base">
                  {{ siteName }}
                </span>
                <span
                  data-testid="home-brand-mode-badge"
                  class="hidden shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ring-1 sm:inline-block"
                  :class="
                    liteMode
                      ? 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-400/30'
                      : 'bg-primary-500/12 text-primary-700 ring-primary-500/20 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-400/30'
                  "
                >
                  {{ liteMode ? st('glass.liteShort') : st('prism.studioTag') }}
                </span>
              </div>
            </div>

            <!-- Nav Actions (Prominent 1-Click Lite Toggle + Liquid Glass Studio + CTA) -->
            <div class="flex shrink-0 items-center gap-1 sm:gap-2">
              <LiquidGlassControlCenter :show-workspace-controls="false" />
              <LocaleSwitcher />

              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="hidden rounded-full p-2 text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white md:inline-flex"
                :title="t('home.viewDocs')"
              >
                <Icon name="book" size="md" />
              </a>

              <router-link
                v-if="showModelPlazaEntry"
                to="/model-plaza"
                class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-100 dark:hover:bg-white/10 dark:hover:text-white sm:px-3"
                :title="t('nav.modelPlaza')"
              >
                <Icon name="grid" size="sm" />
                <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
              </router-link>

              <button
                type="button"
                data-testid="home-theme-toggle"
                @click="toggleTheme"
                class="hidden rounded-full p-2 text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white sm:inline-flex"
                :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
              >
                <Icon v-if="isDark" name="sun" size="md" />
                <Icon v-else name="moon" size="md" />
              </button>

              <router-link
                v-if="isAuthenticated"
                :to="dashboardPath"
                class="lg-pill-btn lg-pill-btn-primary shrink-0 whitespace-nowrap py-1.5 pl-1.5 pr-3 text-xs sm:pr-3.5"
              >
                <span
                  class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/25 text-[10px] font-bold text-white"
                >
                  {{ userInitial }}
                </span>
                <span>{{ t('home.dashboard') }}</span>
              </router-link>
              <router-link
                v-else
                to="/login"
                class="lg-pill-btn lg-pill-btn-primary shrink-0 whitespace-nowrap px-3.5 py-1.5 text-xs sm:px-4"
              >
                {{ t('home.login') }}
              </router-link>
            </div>
          </nav>
        </LiquidGlassSurface>
      </div>
    </header>

    <!-- Main Editorial Liquid Glass Showcase -->
    <main class="relative z-10 flex-1 px-4 pb-20 pt-12 sm:px-6 md:pt-16">
      <div class="mx-auto max-w-6xl space-y-16 md:space-y-20">
        <!-- SECTION 1: Architectural Editorial Optical Hero -->
        <section class="mx-auto max-w-3xl text-center">
          <!-- Eyebrow Glass Pill -->
          <div class="mb-6 flex justify-center">
            <LiquidGlassSurface variant="chip" :interactive="true" class="max-w-full px-4 py-1.5">
              <span class="inline-flex max-w-full items-center gap-2 text-xs font-medium text-slate-700 dark:text-dark-100">
                <span class="relative flex h-2 w-2 shrink-0">
                  <span
                    v-if="!liteMode"
                    class="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-75"
                  ></span>
                  <span class="relative inline-flex h-2 w-2 rounded-full bg-primary-500"></span>
                </span>
                <span class="truncate">{{ siteSubtitle }}</span>
              </span>
            </LiquidGlassSurface>
          </div>

          <!-- Monumental Balanced Headline -->
          <h1
            class="lg-hero-title mx-auto max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-[-0.04em] sm:text-5xl md:text-6xl"
            style="word-break: keep-all; text-wrap: balance"
          >
            {{ t('home.heroSubtitle') }}
          </h1>

          <p
            class="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-dark-200 sm:text-lg"
            style="text-wrap: balance"
          >
            {{ t('home.heroDescription') }}
          </p>

          <!-- Sculpted Liquid Glass Primary & Secondary CTAs -->
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <router-link
              :to="isAuthenticated ? dashboardPath : '/login'"
              class="lg-pill-btn lg-pill-btn-primary px-7 py-3 text-sm sm:text-base"
            >
              <span>{{ isAuthenticated ? t('home.goToDashboard') : t('home.getStarted') }}</span>
              <Icon name="arrowRight" size="sm" />
            </router-link>

            <a
              v-if="docUrl"
              :href="docUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="lg-pill-btn lg-pill-btn-glass px-6 py-3 text-sm text-slate-800 dark:text-white sm:text-base"
            >
              <Icon name="book" size="sm" />
              <span>{{ t('home.viewDocs') }}</span>
            </a>

            <a
              v-else
              href="#quickstart"
              @click.prevent="scrollToQuickStart"
              class="lg-pill-btn lg-pill-btn-glass px-6 py-3 text-sm text-slate-800 dark:text-white sm:text-base"
            >
              <Icon name="terminal" size="sm" />
              <span>{{ st('prism.quickStartJump') }}</span>
            </a>
          </div>

          <!-- 3 Translucent Optical Capability Capsules -->
          <div class="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <LiquidGlassSurface
              v-for="tag in capabilityTags"
              :key="tag.label"
              variant="chip"
              :interactive="true"
              class="px-3.5 py-1.5"
            >
              <span class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-dark-100">
                <Icon :name="tag.icon" size="xs" :class="tag.colorClass" />
                <span>{{ tag.label }}</span>
              </span>
            </LiquidGlassSurface>
          </div>
        </section>

        <!-- SECTION 2: Interactive One Key -> Optical Prism Fan-Out + Live Protocol QuickStart -->
        <OpticalRoutingShowcase :site-name="siteName" :api-base-url="apiBaseUrl" />

        <!-- SECTION 3: Architectural Value Bento + Sculpted Comparison Sheet -->
        <section class="space-y-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-2xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white sm:text-3xl">
              {{ t('home.comparison.title') }}
            </h2>
          </div>

          <!-- 3-Column Feature Bento -->
          <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
            <LiquidGlassSurface
              v-for="(feature, idx) in featureCards"
              :key="feature.key"
              variant="card"
              :interactive="true"
              class="group flex flex-col justify-between p-6 sm:p-7"
            >
              <div>
                <div class="mb-5 flex items-center justify-between">
                  <span
                    class="flex h-11 w-11 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105"
                    :class="feature.badgeClass"
                  >
                    <Icon :name="feature.icon" size="md" />
                  </span>
                  <span class="font-mono text-[11px] font-semibold tracking-widest text-slate-400 dark:text-dark-400">
                    0{{ idx + 1 }}
                  </span>
                </div>
                <h3 class="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {{ feature.title }}
                </h3>
                <p class="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                  {{ feature.desc }}
                </p>
              </div>
            </LiquidGlassSurface>
          </div>

          <!-- Sculpted Liquid Glass Comparison Sheet -->
          <LiquidGlassSurface variant="sheet" :interactive="false" class="overflow-hidden p-5 sm:p-7">
            <div class="overflow-x-auto">
              <table class="w-full min-w-[560px] border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr>
                    <th class="border-b border-black/[0.07] pb-3.5 pr-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:text-dark-300">
                      {{ t('home.comparison.headers.feature') }}
                    </th>
                    <th class="border-b border-black/[0.07] px-4 pb-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:text-dark-300">
                      {{ t('home.comparison.headers.official') }}
                    </th>
                    <th class="rounded-t-2xl border-b border-primary-500/20 bg-primary-500/[0.07] px-4 pb-3.5 pt-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-700 dark:border-primary-400/25 dark:bg-primary-400/[0.1] dark:text-primary-200">
                      {{ t('home.comparison.headers.us') }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(row, rowIdx) in comparisonRows"
                    :key="row.key"
                    class="transition-colors hover:bg-white/40 dark:hover:bg-white/[0.03]"
                  >
                    <td
                      class="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white"
                      :class="rowIdx < comparisonRows.length - 1 ? 'border-b border-black/[0.05] dark:border-white/[0.06]' : ''"
                    >
                      {{ row.feature }}
                    </td>
                    <td
                      class="px-4 py-3.5 text-slate-500 dark:text-dark-300"
                      :class="rowIdx < comparisonRows.length - 1 ? 'border-b border-black/[0.05] dark:border-white/[0.06]' : ''"
                    >
                      {{ row.official }}
                    </td>
                    <td
                      class="bg-primary-500/[0.05] px-4 py-3.5 dark:bg-primary-400/[0.08]"
                      :class="[
                        rowIdx < comparisonRows.length - 1 ? 'border-b border-primary-500/12 dark:border-primary-400/15' : 'rounded-b-2xl'
                      ]"
                    >
                      <span class="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                        <span
                          class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300"
                        >
                          <Icon name="check" size="xs" />
                        </span>
                        <span>{{ row.ours }}</span>
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </LiquidGlassSurface>
        </section>

        <!-- SECTION 4: Closing Luminous Glass CTA Sheet -->
        <section>
          <LiquidGlassSurface
            variant="sheet"
            tone="elevated"
            :interactive="true"
            class="px-6 py-10 text-center sm:px-10 sm:py-12"
          >
            <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white/80 p-2 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20">
              <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
              <PrismBrandMark v-else />
            </div>
            <h2
              class="lg-hero-title mx-auto max-w-2xl text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl"
              style="text-wrap: balance"
            >
              {{ t('home.cta.title') }}
            </h2>
            <p class="mx-auto mt-3 max-w-xl text-sm text-slate-600 dark:text-dark-200 sm:text-base">
              {{ t('home.cta.description') }}
            </p>
            <div class="mt-7 flex justify-center">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                class="lg-pill-btn lg-pill-btn-primary px-7 py-3 text-sm sm:text-base"
              >
                <span>{{ isAuthenticated ? t('home.goToDashboard') : t('home.getStarted') }}</span>
                <Icon name="arrowRight" size="sm" />
              </router-link>
            </div>
          </LiquidGlassSurface>
        </section>
      </div>
    </main>

    <!-- Minimalist Branded Footer -->
    <footer class="relative z-10 border-t border-black/[0.06] px-4 py-6 dark:border-white/[0.08] sm:px-6">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-dark-400">
        <div class="flex items-center gap-2">
          <span class="flex h-5 w-5 items-center justify-center overflow-hidden rounded-full">
            <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
            <PrismBrandMark v-else />
          </span>
          <span class="font-medium text-slate-700 dark:text-dark-200">{{ siteName }}</span>
          <span class="opacity-45">·</span>
          <span>&copy; {{ currentYear }} {{ t('home.footer.allRightsReserved') }}</span>
        </div>

        <div class="flex items-center gap-4">
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            {{ t('home.docs') }}
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            {{ t('nav.modelPlaza') }}
          </router-link>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore, useAuthStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import LiquidGlassControlCenter from '../../components/LiquidGlassControlCenter.vue'
import LiquidGlassSurface from '../../components/LiquidGlassSurface.vue'
import PrismBrandMark from '../../components/PrismBrandMark.vue'
import OpticalRoutingShowcase from '../../components/OpticalRoutingShowcase.vue'
import { useLidarBackground } from '../../composables/useLidarBackground'
import { usePerformanceMode } from '../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../locales'

const { t } = useI18n()
const { st } = useSpatialI18n()
const authStore = useAuthStore()
const appStore = useAppStore()
const { lidarBgEnabled } = useLidarBackground()
const { liteMode } = usePerformanceMode()

const siteName = computed(() => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'Sub2API')
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true
  })
)
const siteSubtitle = computed(
  () => appStore.cachedPublicSettings?.site_subtitle || 'AI API Gateway Platform'
)
const apiBaseUrl = computed(
  () => appStore.cachedPublicSettings?.api_base_url || appStore.apiBaseUrl || ''
)
const docUrl = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || '')
)
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(() => appStore.cachedPublicSettings?.compact_home_enabled === true)
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))

const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

const isAuthenticated = computed(() => authStore.isAuthenticated)
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value)
)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => (isAdmin.value ? '/admin/dashboard' : '/dashboard'))
const userInitial = computed(() => {
  const user = authStore.user
  if (!user || !user.email) return ''
  return user.email.charAt(0).toUpperCase()
})

const currentYear = computed(() => new Date().getFullYear())
const isDark = ref(document.documentElement.classList.contains('dark'))

const capabilityTags = computed(() => [
  {
    icon: 'swap' as const,
    label: t('home.tags.subscriptionToApi'),
    colorClass: 'text-primary-600 dark:text-primary-300'
  },
  {
    icon: 'shield' as const,
    label: t('home.tags.stickySession'),
    colorClass: 'text-emerald-600 dark:text-emerald-300'
  },
  {
    icon: 'chart' as const,
    label: t('home.tags.realtimeBilling'),
    colorClass: 'text-amber-600 dark:text-amber-300'
  }
])

const featureCards = computed(() => [
  {
    key: 'unifiedGateway',
    icon: 'server' as const,
    title: t('home.features.unifiedGateway'),
    desc: t('home.features.unifiedGatewayDesc'),
    badgeClass:
      'bg-primary-500/12 text-primary-600 ring-primary-500/25 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-300/30'
  },
  {
    key: 'multiAccount',
    icon: 'users' as const,
    title: t('home.features.multiAccount'),
    desc: t('home.features.multiAccountDesc'),
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-300/30'
  },
  {
    key: 'balanceQuota',
    icon: 'creditCard' as const,
    title: t('home.features.balanceQuota'),
    desc: t('home.features.balanceQuotaDesc'),
    badgeClass:
      'bg-amber-500/12 text-amber-600 ring-amber-500/25 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-300/30'
  }
])

const COMPARISON_KEYS = ['pricing', 'models', 'management', 'stability', 'control'] as const

const comparisonRows = computed(() =>
  COMPARISON_KEYS.map((key) => ({
    key,
    feature: t(`home.comparison.items.${key}.feature`),
    official: t(`home.comparison.items.${key}.official`),
    ours: t(`home.comparison.items.${key}.us`)
  }))
)

let themeObserver: MutationObserver | null = null

function scrollToQuickStart() {
  const target = document.getElementById('quickstart')
  if (!target) return
  target.scrollIntoView({
    behavior: liteMode.value ? 'auto' : 'smooth',
    block: 'start'
  })
}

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

  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
})
</script>
