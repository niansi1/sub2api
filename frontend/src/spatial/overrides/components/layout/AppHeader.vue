<template>
  <!-- Spatial 3-Island Floating Grouped Navigation (Default Mode) -->
  <SpatialNavIsland v-if="layoutMode === 'island'" />

  <!-- Classic Liquid Glass Sidebar Companion Header (Fallback Mode) -->
  <header
    v-else
    class="glass sticky top-0 z-30 border-b border-white/60 dark:border-white/15 lg:mx-8 lg:mt-3.5 lg:top-3.5 lg:rounded-[24px] lg:border"
  >
    <div class="flex h-16 items-center justify-between gap-2 px-2 sm:px-4 md:px-6">
      <!-- Left: Mobile Menu Toggle + Page Title -->
      <div class="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          @click="toggleMobileSidebar"
          class="btn-ghost btn-icon lg:hidden"
          :aria-label="t('common.toggleMenu')"
        >
          <Icon name="menu" size="md" />
        </button>

        <div class="hidden lg:block">
          <h1 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ pageTitle }}
          </h1>
          <p v-if="pageDescription" class="text-xs text-gray-500 dark:text-dark-400">
            {{ pageDescription }}
          </p>
        </div>
      </div>

      <!-- Right: Search + Announcements + Docs + Liquid Glass Control Center + Balance + User Dropdown -->
      <div class="flex min-w-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          @click="openCommandPalette"
          class="hidden items-center gap-1.5 rounded-full bg-black/5 px-2.5 py-1 font-mono text-[11px] text-gray-600 transition-colors hover:bg-black/10 dark:bg-white/8 dark:text-dark-200 dark:hover:bg-white/15 sm:inline-flex"
          :title="st('cmd.openHint')"
        >
          <Icon name="search" size="xs" />
          <span>⌘K</span>
        </button>

        <AnnouncementBell v-if="user" />

        <a
          v-if="docUrl"
          :href="docUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-black/5 hover:text-gray-900 dark:text-dark-300 dark:hover:bg-white/10 dark:hover:text-white sm:flex"
        >
          <Icon name="book" size="sm" />
          <span class="hidden sm:inline">{{ t('nav.docs') }}</span>
        </a>

        <router-link
          v-if="user && modelPlazaEnabled"
          :to="{ path: '/model-plaza', query: { embedded: '1' } }"
          :title="t('nav.modelPlaza')"
          :aria-label="t('nav.modelPlaza')"
          class="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-black/5 hover:text-gray-900 dark:text-dark-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <Icon name="grid" size="sm" />
          <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
        </router-link>

        <LiquidGlassControlCenter :show-workspace-controls="true" />

        <LocaleSwitcher />

        <SubscriptionProgressMini v-if="user && !authStore.isSimpleMode && subscriptionFeatureEnabled" />

        <div
          v-if="user && !authStore.isSimpleMode"
          class="hidden items-center gap-1.5 rounded-full bg-primary-500/12 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-primary-700 dark:bg-primary-400/15 dark:text-primary-200 sm:flex"
        >
          <span>{{ formatHeaderMoney(availableBalance) }}</span>
        </div>

        <!-- User Dropdown (Teleported to body to prevent Chromium nested backdrop-filter suppression) -->
        <div v-if="user" ref="dropdownRef" class="relative">
          <button
            type="button"
            data-testid="sidebar-header-user-trigger"
            :aria-expanded="dropdownOpen"
            aria-haspopup="menu"
            @click="toggleDropdown"
            class="flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <img
              v-if="avatarUrl"
              :src="avatarUrl"
              :alt="displayName"
              class="h-8 w-8 rounded-full object-cover"
            />
            <span
              v-else
              class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-xs font-bold text-white"
            >
              {{ userInitials }}
            </span>
            <div class="hidden text-left md:block">
              <p class="max-w-[110px] truncate text-sm font-medium text-gray-900 dark:text-white">
                {{ displayName }}
              </p>
              <p class="text-xs text-gray-500 dark:text-dark-400">
                {{ t('admin.users.roles.' + user.role) }}
              </p>
            </div>
            <Icon name="chevronDown" size="xs" class="text-gray-400" />
          </button>

          <Teleport to="body">
            <transition name="dropdown">
              <div
                v-if="dropdownOpen"
                ref="dropdownPanelRef"
                data-testid="sidebar-header-user-menu"
                class="fixed z-[60] w-60 max-w-[calc(100vw-24px)]"
                :style="dropdownStyle"
              >
                <LiquidGlassSurface variant="sheet" :interactive="false" class="lg-popover-glass p-2">
                  <div class="border-b border-black/8 px-3 py-2 dark:border-white/10">
                    <p class="truncate text-sm font-semibold text-gray-900 dark:text-white">{{ displayName }}</p>
                    <p class="truncate text-xs text-gray-500 dark:text-dark-300">{{ user.email }}</p>
                  </div>
                  <div class="py-1">
                    <router-link
                      to="/profile"
                      @click="closeDropdown"
                      class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-black/5 dark:text-dark-200 dark:hover:bg-white/10"
                    >
                      <Icon name="user" size="sm" />
                      <span>{{ t('nav.profile') }}</span>
                    </router-link>
                    <button
                      type="button"
                      @click="handleSwitchToIsland"
                      class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-black/5 dark:text-dark-200 dark:hover:bg-white/10"
                    >
                      <Icon name="swap" size="sm" />
                      <span>{{ st('layoutToIsland') }}</span>
                    </button>
                    <button
                      v-if="showOnboardingButton"
                      type="button"
                      @click="handleReplayGuide"
                      class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-black/5 dark:text-dark-200 dark:hover:bg-white/10"
                    >
                      <Icon name="questionCircle" size="sm" />
                      <span>{{ t('onboarding.restartTour') }}</span>
                    </button>
                    <button
                      type="button"
                      @click="handleLogout"
                      class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/15"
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
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAdminSettingsStore, useAppStore, useAuthStore, useOnboardingStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import { resolveRouteMetaKeys } from '@/router/title'
import { resolveSiteBillingMode } from '@/utils/siteBillingMode'
import { useLayoutMode } from '../../../composables/useLayoutMode'
import { useCommandPalette } from '../../../composables/useSpatialNavigation'
import { useSpatialI18n } from '../../../locales'
import SpatialNavIsland from '../../../components/SpatialNavIsland.vue'
import LiquidGlassControlCenter from '../../../components/LiquidGlassControlCenter.vue'
import LiquidGlassSurface from '../../../components/LiquidGlassSurface.vue'
import AnnouncementBell from '@/components/common/AnnouncementBell.vue'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import SubscriptionProgressMini from '@/components/common/SubscriptionProgressMini.vue'
import Icon from '@/components/icons/Icon.vue'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const { st } = useSpatialI18n()
const appStore = useAppStore()
const authStore = useAuthStore()
const adminSettingsStore = useAdminSettingsStore()
const onboardingStore = useOnboardingStore()
const { layoutMode, toggleLayoutMode } = useLayoutMode()
const { openCommandPalette } = useCommandPalette()

const user = computed(() => authStore.user)
const dropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const dropdownPanelRef = ref<HTMLElement | null>(null)
const dropdownTop = ref(76)
const dropdownLeft = ref(12)

const dropdownStyle = computed(() => ({
  top: `${dropdownTop.value}px`,
  left: `${dropdownLeft.value}px`
}))
const docUrl = computed(() => sanitizeUrl(appStore.docUrl))
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))
const avatarUrl = computed(() => user.value?.avatar_url?.trim() || '')
const availableBalance = computed(() => Number(user.value?.balance || 0))
const showOnboardingButton = computed(() => !authStore.isSimpleMode && user.value?.role === 'admin')
const subscriptionFeatureEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.subscription))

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

function toggleMobileSidebar() {
  appStore.toggleMobileSidebar()
}

function updateDropdownPosition() {
  if (typeof window === 'undefined' || !dropdownRef.value) return
  const margin = 12
  const vw = window.innerWidth || 375
  const vh = window.innerHeight || 800
  const rect = dropdownRef.value.getBoundingClientRect()
  const panelW = Math.min(dropdownPanelRef.value?.offsetWidth || 240, Math.max(200, vw - margin * 2))
  const panelH = dropdownPanelRef.value?.offsetHeight || 220
  dropdownLeft.value = Math.round(Math.max(margin, Math.min(rect.right - panelW, vw - panelW - margin)))
  dropdownTop.value = Math.round(Math.max(margin, Math.min(rect.bottom + 10, Math.max(margin, vh - panelH - margin))))
}

function toggleDropdown() {
  dropdownOpen.value = !dropdownOpen.value
  if (dropdownOpen.value) {
    updateDropdownPosition()
    void nextTick(updateDropdownPosition)
  }
}

function closeDropdown() {
  dropdownOpen.value = false
}

function handleSwitchToIsland() {
  closeDropdown()
  toggleLayoutMode()
}

async function handleLogout() {
  closeDropdown()
  try {
    await authStore.logout()
  } catch (error) {
    console.error('Logout error:', error)
  }
  await router.push('/login')
}

function handleReplayGuide() {
  closeDropdown()
  onboardingStore.replay()
}

function formatHeaderMoney(value: number) {
  if (!Number.isFinite(value)) return '$0.00'
  return `$${value.toFixed(2)}`
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (
    dropdownRef.value &&
    !dropdownRef.value.contains(target) &&
    (!dropdownPanelRef.value || !dropdownPanelRef.value.contains(target))
  ) {
    closeDropdown()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && dropdownOpen.value) {
    closeDropdown()
  }
}

function handleViewportChange() {
  if (dropdownOpen.value) updateDropdownPosition()
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', handleViewportChange, { passive: true })
  window.addEventListener('scroll', handleViewportChange, { passive: true })
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', handleViewportChange)
  window.removeEventListener('scroll', handleViewportChange)
})
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
}
</style>
