<template>
  <header class="sticky top-3 z-30 mx-auto w-full max-w-[1480px] px-3 sm:px-5 lg:px-4 xl:px-8">
    <div class="flex items-center justify-between gap-2 xl:gap-4">
      <!-- ISLAND 1 (LEFT): Mobile Menu Trigger + Bespoke Spatial Brand Capsule + Interactive Version Updater -->
      <div class="flex shrink-0 items-center gap-1.5 xl:gap-2">
        <LiquidGlassSurface variant="pill" :interactive="true" :elastic="true" class="shrink-0 px-2 py-1.5 sm:px-3 lg:px-2 xl:px-3">
          <div class="flex items-center gap-2.5">
            <button
              type="button"
              @click="toggleMobileSidebar"
              class="flex h-8 w-8 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-black/5 dark:text-dark-100 dark:hover:bg-white/10 lg:hidden"
              :aria-label="t('common.toggleMenu')"
            >
              <Icon name="menu" size="md" />
            </button>

            <router-link
              :to="homePath"
              class="flex items-center gap-2.5 transition-opacity hover:opacity-90 sm:pr-1 lg:pr-0 xl:pr-1"
            >
              <span
                class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-white/80 dark:bg-white/[0.08] dark:ring-white/20"
              >
                <img
                  v-if="siteLogo"
                  :src="siteLogo"
                  alt="Logo"
                  class="h-full w-full object-contain"
                />
                <PrismBrandMark v-else />
              </span>
              <span class="hidden max-w-[120px] truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white sm:inline lg:hidden xl:inline">
                {{ siteName }}
              </span>
            </router-link>
          </div>
        </LiquidGlassSurface>

        <!-- Interactive VersionBadge placed outside LiquidGlassSurface so its update/rollback dropdown is never clipped -->
        <div
          v-if="siteVersion || authStore.isAdmin"
          class="spatial-version-host relative z-40 hidden shrink-0 sm:block"
          data-testid="spatial-version-badge"
        >
          <VersionBadge :version="siteVersion" />
        </div>
      </div>

      <!-- ISLAND 2 (CENTER · DESKTOP): Grouped Liquid Glass Navigation Capsule with Fluid Sliding Droplet -->
      <div ref="navContainerRef" class="relative hidden shrink-0 lg:block">
        <LiquidGlassSurface variant="pill" :interactive="false" class="overflow-visible px-1.5 py-1">
          <nav
            ref="navTrackRef"
            class="relative flex items-center gap-0.5 xl:gap-1"
            :aria-label="st('nav.primaryNav')"
          >
            <!-- Fluid Sliding Liquid Glass Active Indicator -->
            <span
              v-show="navSliderVisible"
              class="lg-sliding-indicator"
              :style="navSliderStyle"
              aria-hidden="true"
            ></span>

            <template v-for="(domain, idx) in navDomains" :key="domain.id">
              <!-- Direct single-target domain -->
              <router-link
                v-if="domain.directPath && domain.items.length === 1 && !domain.secondaryItems?.length"
                :ref="(el) => setDomainRef(el, idx)"
                :to="domain.directPath"
                class="spatial-nav-pill relative z-10"
                :class="{ 'spatial-nav-pill-active': isDomainActive(domain) }"
                @click="openDomainId = null"
              >
                <span class="spatial-nav-dot" :class="{ 'spatial-nav-dot-active': isDomainActive(domain) }"></span>
                <span class="whitespace-nowrap">{{ domain.label }}</span>
              </router-link>

              <!-- Grouped domain button with floating Liquid Glass Mega-Popover -->
              <button
                v-else
                :ref="(el) => setDomainRef(el, idx)"
                type="button"
                class="spatial-nav-pill relative z-10"
                :class="{
                  'spatial-nav-pill-active': isDomainActive(domain) || openDomainId === domain.id
                }"
                :aria-expanded="openDomainId === domain.id"
                @click="handleDomainClick(domain)"
              >
                <span class="spatial-nav-dot" :class="{ 'spatial-nav-dot-active': isDomainActive(domain) }"></span>
                <span class="whitespace-nowrap">{{ domain.label }}</span>
                <Icon
                  name="chevronDown"
                  size="xs"
                  class="opacity-65 transition-transform duration-200"
                  :class="openDomainId === domain.id ? 'rotate-180 opacity-100' : ''"
                />
              </button>
            </template>
          </nav>
        </LiquidGlassSurface>

        <!-- Floating Liquid Glass Mega-Popover -->
        <transition name="island-popover">
          <div
            v-if="activeOpenDomain"
            class="absolute left-1/2 top-full z-50 mt-3 w-[min(92vw,580px)] -translate-x-1/2"
          >
            <LiquidGlassSurface variant="sheet" :interactive="false" class="lg-popover-glass p-4 sm:p-5">
              <!-- Popover Header -->
              <div class="mb-3.5 flex items-center justify-between border-b border-black/5 pb-2.5 dark:border-white/10">
                <div class="flex items-center gap-2.5">
                  <span class="rounded-md bg-primary-500/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest text-primary-700 dark:bg-primary-400/20 dark:text-primary-200">
                    {{ activeOpenDomain.code }}
                  </span>
                  <span class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-dark-100">
                    {{ activeOpenDomain.label }}
                  </span>
                </div>
                <span class="font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-dark-400">
                  {{ activeOpenDomain.items.length + (activeOpenDomain.secondaryItems?.length || 0) }} {{ st('nav.nodesUnit') }}
                </span>
              </div>

              <!-- Two-Section Split -->
              <div
                v-if="activeOpenDomain.secondaryItems?.length"
                class="grid gap-4 sm:grid-cols-12"
              >
                <div class="space-y-1.5 sm:col-span-5">
                  <p class="px-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-dark-400">
                    {{ st('nav.systemCore') }}
                  </p>
                  <router-link
                    v-for="item in activeOpenDomain.items"
                    :key="item.path"
                    :to="item.path"
                    class="spatial-mega-item"
                    :class="{ 'spatial-mega-item-active': isPathActive(item.path) }"
                    @click="openDomainId = null"
                  >
                    <span class="spatial-mega-icon">
                      <span v-if="item.iconSvg" class="h-4 w-4" v-html="sanitizeSvg(item.iconSvg)"></span>
                      <Icon v-else :name="(item.iconName as any)" size="sm" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-xs font-semibold">{{ item.label }}</span>
                      <span class="block truncate font-mono text-[10px] opacity-55">{{ item.path }}</span>
                    </span>
                  </router-link>
                </div>

                <div class="space-y-1.5 border-t border-black/5 pt-3 dark:border-white/10 sm:col-span-7 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <p class="px-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-dark-400">
                    {{ activeOpenDomain.secondaryTitle }}
                  </p>
                  <div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <router-link
                      v-for="item in activeOpenDomain.secondaryItems"
                      :key="item.path"
                      :to="item.path"
                      class="spatial-mega-item"
                      :class="{ 'spatial-mega-item-active': isPathActive(item.path) }"
                      @click="openDomainId = null"
                    >
                      <span class="spatial-mega-icon">
                        <span v-if="item.iconSvg" class="h-4 w-4" v-html="sanitizeSvg(item.iconSvg)"></span>
                        <Icon v-else :name="(item.iconName as any)" size="sm" />
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-xs font-semibold">{{ item.label }}</span>
                        <span class="block truncate font-mono text-[10px] opacity-55">{{ item.path }}</span>
                      </span>
                    </router-link>
                  </div>
                </div>
              </div>

              <!-- Standard 2-Column Glass Grid -->
              <div v-else class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <router-link
                  v-for="item in activeOpenDomain.items"
                  :key="item.path"
                  :to="item.path"
                  class="spatial-mega-item"
                  :class="{ 'spatial-mega-item-active': isPathActive(item.path) }"
                  @click="openDomainId = null"
                >
                  <span class="spatial-mega-icon">
                    <span v-if="item.iconSvg" class="h-4 w-4" v-html="sanitizeSvg(item.iconSvg)"></span>
                    <Icon v-else :name="(item.iconName as any)" size="sm" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-xs font-semibold">{{ item.label }}</span>
                    <span class="block truncate font-mono text-[10px] opacity-55">{{ item.path }}</span>
                  </span>
                  <span
                    v-if="isPathActive(item.path)"
                    class="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-400 shadow-[0_0_8px_rgb(var(--color-primary-400))]"
                  ></span>
                </router-link>
              </div>
            </LiquidGlassSurface>
          </div>
        </transition>
      </div>

      <!-- ISLAND 3 (RIGHT): Spatial Utilities + Liquid Glass Control Center + Balance + Identity Capsule -->
      <div class="flex shrink-0 items-center gap-2">
        <LiquidGlassSurface variant="pill" :interactive="false" class="overflow-visible px-2 py-1.5 sm:px-2.5">
          <div class="flex items-center gap-1 sm:gap-1.5">
            <!-- Search / Cmd+K Trigger -->
            <button
              type="button"
              @click="openCommandPalette"
              class="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
              :title="st('cmd.openHint')"
              :aria-label="st('cmd.openHint')"
            >
              <Icon name="search" size="sm" />
            </button>

            <!-- Announcement Bell -->
            <AnnouncementBell v-if="user" />

            <!-- Apple Control Center Liquid Glass Studio -->
            <LiquidGlassControlCenter :show-workspace-controls="true" />

            <!-- Subscription Progress Mini -->
            <SubscriptionProgressMini v-if="user && !authStore.isSimpleMode && subscriptionFeatureEnabled" />

            <!-- Balance Telemetry Pill -->
            <div
              v-if="user && !authStore.isSimpleMode"
              class="hidden items-center gap-1.5 rounded-full bg-primary-500/12 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-primary-700 ring-1 ring-primary-500/20 dark:bg-primary-400/14 dark:text-primary-200 dark:ring-primary-400/25 sm:flex lg:hidden xl:flex"
              :title="`${balanceAvailableText}: ${formatHeaderMoney(availableBalance)}`"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]"></span>
              <span>{{ formatHeaderMoney(availableBalance) }}</span>
            </div>

            <!-- User Profile Popover -->
            <div v-if="user" ref="userMenuRef" class="relative">
              <button
                ref="userMenuTriggerRef"
                type="button"
                @click="toggleUserMenu"
                class="flex items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <img
                  v-if="avatarUrl"
                  :src="avatarUrl"
                  :alt="displayName"
                  class="h-7 w-7 rounded-full object-cover ring-1 ring-white/40"
                />
                <span
                  v-else
                  class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-[11px] font-bold text-white shadow-sm ring-1 ring-white/40"
                >
                  {{ userInitials }}
                </span>
                <span class="hidden max-w-[96px] truncate text-xs font-semibold text-slate-800 dark:text-white xl:inline">
                  {{ displayName }}
                </span>
                <Icon name="chevronDown" size="xs" class="text-slate-500 dark:text-dark-300" />
              </button>

              <!-- User Utility Popover (Teleported to body for real backdrop-filter blur & mobile clamping) -->
              <Teleport to="body">
                <transition name="island-popover">
                  <div
                    v-if="userMenuOpen"
                    ref="userMenuPanelRef"
                    class="fixed z-[60] w-72 max-w-[calc(100vw-24px)]"
                    :style="userMenuStyle"
                  >
                    <LiquidGlassSurface variant="sheet" :interactive="false" class="lg-popover-glass p-3.5">
                    <!-- User Identity Card -->
                    <div class="mb-3 flex items-center gap-3 border-b border-black/5 pb-3 dark:border-white/10">
                      <span
                        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-sm font-bold text-white shadow-md"
                      >
                        {{ userInitials }}
                      </span>
                      <div class="min-w-0 flex-1">
                        <p class="truncate text-sm font-semibold text-slate-900 dark:text-white">{{ displayName }}</p>
                        <p class="truncate font-mono text-[11px] text-slate-500 dark:text-dark-300">{{ user.email }}</p>
                      </div>
                      <span
                        class="rounded-full bg-primary-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary-700 dark:bg-primary-400/20 dark:text-primary-200"
                      >
                        {{ t('admin.users.roles.' + user.role) }}
                      </span>
                    </div>

                    <!-- Balance Breakdown -->
                    <div
                      v-if="!authStore.isSimpleMode"
                      class="mb-3 grid grid-cols-2 gap-2 rounded-2xl bg-black/[0.03] p-2.5 font-mono text-xs dark:bg-white/[0.04]"
                    >
                      <div>
                        <p class="text-[10px] text-slate-500 dark:text-dark-400">{{ balanceAvailableText }}</p>
                        <p class="font-semibold text-emerald-600 dark:text-emerald-400">{{ formatHeaderMoney(availableBalance) }}</p>
                      </div>
                      <div>
                        <p class="text-[10px] text-slate-500 dark:text-dark-400">{{ balanceFrozenText }}</p>
                        <p class="font-semibold text-slate-700 dark:text-dark-100">{{ formatHeaderMoney(frozenBalance) }}</p>
                      </div>
                    </div>

                    <!-- Quick Preferences Row (Palette + Locale) -->
                    <div class="mb-2.5 flex items-center justify-between gap-2 rounded-xl bg-black/[0.03] px-2.5 py-2 dark:bg-white/[0.04]">
                      <ColorThemePicker />
                      <LocaleSwitcher />
                    </div>

                    <!-- Action Links -->
                    <div class="space-y-1 text-xs">
                      <router-link
                        to="/profile"
                        @click="userMenuOpen = false"
                        class="spatial-dropdown-item"
                      >
                        <Icon name="user" size="sm" />
                        <span>{{ t('nav.profile') }}</span>
                      </router-link>

                      <router-link
                        v-if="modelPlazaEnabled"
                        :to="{ path: '/model-plaza', query: { embedded: '1' } }"
                        @click="userMenuOpen = false"
                        class="spatial-dropdown-item"
                      >
                        <Icon name="grid" size="sm" />
                        <span>{{ t('nav.modelPlaza') }}</span>
                      </router-link>

                      <a
                        v-if="docUrl"
                        :href="docUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        @click="userMenuOpen = false"
                        class="spatial-dropdown-item"
                      >
                        <Icon name="book" size="sm" />
                        <span>{{ t('nav.docs') }}</span>
                      </a>

                      <button
                        type="button"
                        @click="toggleLidarBg"
                        class="spatial-dropdown-item w-full justify-between"
                      >
                        <span class="flex items-center gap-2.5">
                          <Icon name="sparkles" size="sm" />
                          <span>{{ lidarBgEnabled ? st('toggleAmbientOn') : st('toggleAmbientOff') }}</span>
                        </span>
                        <span
                          class="h-2 w-2 rounded-full"
                          :class="lidarBgEnabled ? 'bg-primary-400 shadow-[0_0_6px_rgb(var(--color-primary-400))]' : 'bg-slate-400/50'"
                        ></span>
                      </button>

                      <button
                        type="button"
                        @click="handleSwitchLayout"
                        class="spatial-dropdown-item hidden w-full lg:flex"
                      >
                        <Icon name="swap" size="sm" />
                        <span>{{ layoutMode === 'island' ? st('layoutToSidebar') : st('layoutToIsland') }}</span>
                      </button>

                      <button
                        v-if="showOnboardingButton"
                        type="button"
                        @click="handleReplayGuide"
                        class="spatial-dropdown-item w-full"
                      >
                        <Icon name="questionCircle" size="sm" />
                        <span>{{ t('onboarding.restartTour') }}</span>
                      </button>

                      <div class="my-1.5 border-t border-black/5 dark:border-white/10"></div>

                      <button
                        type="button"
                        @click="handleLogout"
                        class="spatial-dropdown-item w-full text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                      >
                        <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                        </svg>
                        <span>{{ t('nav.logout') }}</span>
                      </button>
                    </div>
                    </LiquidGlassSurface>
                  </div>
                </transition>
              </Teleport>
            </div>
          </div>
        </LiquidGlassSurface>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore, useAuthStore, useOnboardingStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import { sanitizeSvg } from '@/utils/sanitize'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import { useLidarBackground } from '../composables/useLidarBackground'
import { useLayoutMode } from '../composables/useLayoutMode'
import {
  useCommandPalette,
  useSpatialNavigation,
  type SpatialNavDomain
} from '../composables/useSpatialNavigation'
import { useSpatialI18n } from '../locales'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import LiquidGlassControlCenter from './LiquidGlassControlCenter.vue'
import PrismBrandMark from './PrismBrandMark.vue'
import ColorThemePicker from './ColorThemePicker.vue'
import AnnouncementBell from '@/components/common/AnnouncementBell.vue'
import VersionBadge from '@/components/common/VersionBadge.vue'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import SubscriptionProgressMini from '@/components/common/SubscriptionProgressMini.vue'
import Icon from '@/components/icons/Icon.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { st } = useSpatialI18n()
const appStore = useAppStore()
const authStore = useAuthStore()
const onboardingStore = useOnboardingStore()
const { lidarBgEnabled, toggleLidarBg } = useLidarBackground()
const { layoutMode, toggleLayoutMode } = useLayoutMode()
const { openCommandPalette } = useCommandPalette()
const { navDomains, isPathActive, isDomainActive } = useSpatialNavigation()

const navContainerRef = ref<HTMLElement | null>(null)
const navTrackRef = ref<HTMLElement | null>(null)
const domainEls = ref<Array<HTMLElement | null>>([])
const userMenuRef = ref<HTMLElement | null>(null)
const userMenuTriggerRef = ref<HTMLElement | null>(null)
const userMenuPanelRef = ref<HTMLElement | null>(null)
const openDomainId = ref<string | null>(null)
const userMenuOpen = ref(false)
const userMenuTop = ref(64)
const userMenuLeft = ref(12)

const navSliderLeft = ref(0)
const navSliderWidth = ref(0)
const navSliderVisible = ref(false)
let navResizeObserver: ResizeObserver | null = null
let unmounted = false

const userMenuStyle = computed(() => ({
  top: `${userMenuTop.value}px`,
  left: `${userMenuLeft.value}px`
}))

function updateUserMenuPosition() {
  if (typeof window === 'undefined' || !userMenuTriggerRef.value) return
  const margin = 12
  const vw = window.innerWidth || 375
  const vh = window.innerHeight || 800
  const rect = userMenuTriggerRef.value.getBoundingClientRect()
  const panelW = Math.min(userMenuPanelRef.value?.offsetWidth || 288, Math.max(220, vw - margin * 2))
  const panelH = userMenuPanelRef.value?.offsetHeight || 360
  userMenuLeft.value = Math.round(Math.max(margin, Math.min(rect.right - panelW, vw - panelW - margin)))
  userMenuTop.value = Math.round(Math.max(margin, Math.min(rect.bottom + 12, Math.max(margin, vh - panelH - margin))))
}

function toggleUserMenu() {
  userMenuOpen.value = !userMenuOpen.value
  if (userMenuOpen.value) {
    openDomainId.value = null
    updateUserMenuPosition()
    void nextTick(updateUserMenuPosition)
  }
}

function setDomainRef(el: Element | ComponentPublicInstance | null, idx: number) {
  if (!el) {
    domainEls.value[idx] = null
    return
  }
  domainEls.value[idx] = '$el' in el ? (el.$el as HTMLElement) : (el as HTMLElement)
}

const navSliderStyle = computed(() => ({
  width: `${navSliderWidth.value}px`,
  transform: `translateX(${navSliderLeft.value}px)`
}))

function updateNavSlider() {
  if (unmounted) return
  const highlightedIdx = openDomainId.value
    ? navDomains.value.findIndex((d) => d.id === openDomainId.value)
    : navDomains.value.findIndex((d) => isDomainActive(d))

  const el = highlightedIdx >= 0 ? domainEls.value[highlightedIdx] : null
  if (!el || !navTrackRef.value) {
    navSliderVisible.value = false
    return
  }
  navSliderLeft.value = el.offsetLeft
  navSliderWidth.value = el.offsetWidth
  navSliderVisible.value = navSliderWidth.value > 0
}

const user = computed(() => authStore.user)
const homePath = computed(() => (authStore.isAdmin ? '/admin/dashboard' : '/dashboard'))
const siteName = computed(() => appStore.siteName || 'Sub2API')
const siteLogo = computed(() => sanitizeUrl(appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true }))
const siteVersion = computed(() => appStore.siteVersion || appStore.cachedPublicSettings?.version || '')
const docUrl = computed(() => sanitizeUrl(appStore.docUrl))
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))
const subscriptionFeatureEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.subscription))
const showOnboardingButton = computed(() => !authStore.isSimpleMode && user.value?.role === 'admin')

const avatarUrl = computed(() => user.value?.avatar_url?.trim() || '')
const availableBalance = computed(() => Number(user.value?.balance || 0))
const frozenBalance = computed(() => Number(user.value?.frozen_balance || 0))
const balanceAvailableText = computed(() =>
  t('common.availableBalance') === 'common.availableBalance' ? '可用余额' : t('common.availableBalance')
)
const balanceFrozenText = computed(() =>
  t('common.frozenBalance') === 'common.frozenBalance' ? '冻结金额' : t('common.frozenBalance')
)

const userInitials = computed(() => {
  if (!user.value) return ''
  if (user.value.username) return user.value.username.substring(0, 2).toUpperCase()
  if (user.value.email) return user.value.email.split('@')[0].substring(0, 2).toUpperCase()
  return ''
})

const displayName = computed(() => {
  if (!user.value) return ''
  return user.value.username || user.value.email?.split('@')[0] || ''
})

const activeOpenDomain = computed(
  () => navDomains.value.find((d) => d.id === openDomainId.value) ?? null
)

function handleDomainClick(domain: SpatialNavDomain) {
  if (openDomainId.value === domain.id) {
    openDomainId.value = null
  } else {
    openDomainId.value = domain.id
    userMenuOpen.value = false
  }
}

function toggleMobileSidebar() {
  appStore.toggleMobileSidebar()
}

function handleSwitchLayout() {
  userMenuOpen.value = false
  openDomainId.value = null
  toggleLayoutMode()
}

function handleReplayGuide() {
  userMenuOpen.value = false
  onboardingStore.replay()
}

async function handleLogout() {
  userMenuOpen.value = false
  try {
    await authStore.logout()
  } catch (error) {
    console.error('Logout error:', error)
  }
  await router.push('/login')
}

function formatHeaderMoney(value: number) {
  if (!Number.isFinite(value)) return '$0.00'
  return `$${value.toFixed(2)}`
}

function handleOutsideClick(event: MouseEvent) {
  const target = event.target as Node
  if (navContainerRef.value && !navContainerRef.value.contains(target)) {
    openDomainId.value = null
  }
  if (
    userMenuOpen.value &&
    !userMenuRef.value?.contains(target) &&
    !userMenuPanelRef.value?.contains(target)
  ) {
    userMenuOpen.value = false
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    openDomainId.value = null
    userMenuOpen.value = false
  }
}

watch(userMenuOpen, (open) => {
  if (typeof window === 'undefined') return
  if (open) {
    updateUserMenuPosition()
    void nextTick(updateUserMenuPosition)
    window.addEventListener('resize', updateUserMenuPosition, { passive: true })
    window.addEventListener('scroll', updateUserMenuPosition, { passive: true, capture: true })
  } else {
    window.removeEventListener('resize', updateUserMenuPosition)
    window.removeEventListener('scroll', updateUserMenuPosition, true)
  }
})

watch(
  () => route.path,
  () => {
    openDomainId.value = null
    userMenuOpen.value = false
    void nextTick(updateNavSlider)
  }
)

watch(
  () => [openDomainId.value, navDomains.value.length],
  () => {
    void nextTick(updateNavSlider)
  },
  { immediate: true }
)

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', updateNavSlider, { passive: true })
  void nextTick(updateNavSlider)
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(updateNavSlider)
  }
  if (typeof ResizeObserver !== 'undefined' && navTrackRef.value) {
    navResizeObserver = new ResizeObserver(() => updateNavSlider())
    navResizeObserver.observe(navTrackRef.value)
  }
})

onBeforeUnmount(() => {
  unmounted = true
  document.removeEventListener('click', handleOutsideClick)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', updateNavSlider)
  window.removeEventListener('resize', updateUserMenuPosition)
  window.removeEventListener('scroll', updateUserMenuPosition, true)
  navResizeObserver?.disconnect()
})
</script>

<style scoped>
.spatial-nav-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  border-radius: 9999px;
  padding: 0.38rem 0.56rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  color: rgb(51 65 85);
  transition: color 0.18s ease;
}

@media (min-width: 1280px) {
  .spatial-nav-pill {
    gap: 0.45rem;
    padding: 0.44rem 0.88rem;
    font-size: 0.8rem;
  }
}

.dark .spatial-nav-pill {
  color: rgb(var(--color-dark-200));
}

.spatial-nav-pill:hover {
  color: rgb(15 23 42);
}

.dark .spatial-nav-pill:hover {
  color: #ffffff;
}

.spatial-nav-pill-active {
  color: rgb(var(--color-primary-700));
}

.dark .spatial-nav-pill-active {
  color: #ffffff;
}

.spatial-nav-dot {
  width: 5px;
  height: 5px;
  border-radius: 9999px;
  background: currentColor;
  opacity: 0.28;
  transition: all 0.2s ease;
}

.spatial-nav-dot-active {
  opacity: 1;
  background: rgb(var(--color-primary-500));
  box-shadow: 0 0 8px rgb(var(--color-primary-400));
}

.spatial-mega-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  border-radius: 16px;
  padding: 0.6rem 0.75rem;
  color: rgb(30 41 59);
  border: 1px solid transparent;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;
}

.dark .spatial-mega-item {
  color: rgb(var(--color-dark-100));
}

.spatial-mega-item:hover {
  background: rgba(255, 255, 255, 0.7);
  border-color: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
}

.dark .spatial-mega-item:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
}

.spatial-mega-item-active {
  background: linear-gradient(
    135deg,
    rgb(var(--color-primary-500) / 0.15) 0%,
    rgb(var(--lg-accent-2-rgb) / 0.08) 100%
  );
  border-color: rgb(var(--color-primary-500) / 0.3);
  color: rgb(var(--color-primary-700));
}

.dark .spatial-mega-item-active {
  background: linear-gradient(
    135deg,
    rgb(var(--lg-accent-rgb) / 0.22) 0%,
    rgb(var(--lg-accent-2-rgb) / 0.1) 100%
  );
  border-color: rgb(var(--lg-accent-rgb) / 0.38);
  color: #ffffff;
}

.spatial-mega-icon {
  display: flex;
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.72);
  color: rgb(var(--color-primary-600));
  border: 1px solid rgba(255, 255, 255, 0.85);
}

.dark .spatial-mega-icon {
  background: rgba(255, 255, 255, 0.07);
  color: rgb(var(--color-primary-300));
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.spatial-dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  border-radius: 12px;
  padding: 0.55rem 0.75rem;
  font-weight: 500;
  color: rgb(51 65 85);
  transition: background 0.16s ease, color 0.16s ease;
}

.dark .spatial-dropdown-item {
  color: rgb(var(--color-dark-100));
}

.spatial-dropdown-item:hover {
  background: rgba(255, 255, 255, 0.68);
  color: rgb(15 23 42);
}

.dark .spatial-dropdown-item:hover {
  background: rgba(255, 255, 255, 0.09);
  color: #ffffff;
}

.island-popover-enter-active,
.island-popover-leave-active {
  transition:
    opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.22s cubic-bezier(0.22, 1.15, 0.36, 1);
}

.island-popover-enter-from,
.island-popover-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
