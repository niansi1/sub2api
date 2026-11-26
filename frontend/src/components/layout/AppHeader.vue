<template>
  <!-- Spatial 3-Island Floating Grouped Navigation (Default Mode) -->
  <SpatialNavIsland v-if="layoutMode === 'island'" />

  <!-- Classic Sidebar Companion Header (Fallback Mode) -->
  <header
    v-else
    class="glass sticky top-0 z-30 border-b border-white/60 dark:border-white/15 lg:mx-8 lg:mt-3.5 lg:top-3.5 lg:rounded-[22px] lg:border"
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

      <!-- Right: Search + Announcements + Docs + Palette + Balance + User Dropdown -->
      <div class="flex min-w-0 items-center gap-1 sm:gap-2.5">
        <button
          type="button"
          @click="openCommandPalette"
          class="hidden items-center gap-1.5 rounded-full bg-black/5 px-2.5 py-1 font-mono text-[11px] text-gray-600 transition-colors hover:bg-black/10 dark:bg-white/8 dark:text-dark-200 dark:hover:bg-white/15 sm:inline-flex"
          :title="t('home.lidar.cmd.openHint')"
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
          class="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white sm:flex"
        >
          <Icon name="book" size="sm" />
          <span class="hidden sm:inline">{{ t('nav.docs') }}</span>
        </a>

        <router-link
          v-if="user && modelPlazaEnabled"
          :to="{ path: '/model-plaza', query: { embedded: '1' } }"
          :title="t('nav.modelPlaza')"
          :aria-label="t('nav.modelPlaza')"
          class="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white"
        >
          <Icon name="grid" size="sm" />
          <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
        </router-link>

        <button
          type="button"
          @click="toggleLayoutMode"
          class="hidden items-center justify-center rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-dark-300 dark:hover:bg-white/10 dark:hover:text-white lg:inline-flex"
          :title="t('home.lidar.layoutToIsland')"
          :aria-label="t('home.lidar.layoutToIsland')"
        >
          <Icon name="swap" size="sm" />
        </button>

        <ColorThemePicker class="hidden md:inline-flex" />

        <button
          type="button"
          @click="toggleLidarBg"
          class="flex items-center justify-center rounded-lg p-2 transition-colors hover:bg-gray-100 dark:hover:bg-dark-800"
          :class="
            lidarBgEnabled
              ? 'text-primary-600 dark:text-primary-400'
              : 'text-gray-400 hover:text-gray-600 dark:text-dark-500 dark:hover:text-dark-300'
          "
          :title="lidarBgEnabled ? t('home.lidar.toggleAmbientOn') : t('home.lidar.toggleAmbientOff')"
        >
          <Icon name="sparkles" size="sm" />
        </button>

        <LocaleSwitcher />

        <SubscriptionProgressMini v-if="user && !authStore.isSimpleMode && subscriptionFeatureEnabled" />

        <div
          v-if="user && !authStore.isSimpleMode"
          class="hidden items-center gap-1.5 rounded-full bg-primary-500/10 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-primary-700 dark:bg-primary-400/15 dark:text-primary-200 sm:flex"
        >
          <span>{{ formatHeaderMoney(availableBalance) }}</span>
        </div>

        <!-- User Dropdown -->
        <div v-if="user" ref="dropdownRef" class="relative">
          <button
            @click="toggleDropdown"
            class="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-gray-100 dark:hover:bg-dark-800"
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
              <p class="max-w-[120px] truncate text-sm font-medium text-gray-900 dark:text-white">
                {{ displayName }}
              </p>
              <p class="text-xs text-gray-500 dark:text-dark-400">
                {{ t('admin.users.roles.' + user.role) }}
              </p>
            </div>
            <Icon name="chevronDown" size="xs" class="text-gray-400" />
          </button>

          <transition name="dropdown">
            <div
              v-if="dropdownOpen"
              class="dropdown absolute right-0 mt-2 w-56 p-2"
            >
              <div class="border-b border-gray-100 px-3 py-2 dark:border-dark-700">
                <p class="truncate text-sm font-semibold text-gray-900 dark:text-white">{{ displayName }}</p>
                <p class="truncate text-xs text-gray-500 dark:text-dark-400">{{ user.email }}</p>
              </div>
              <div class="py-1">
                <router-link
                  to="/profile"
                  @click="closeDropdown"
                  class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-dark-200 dark:hover:bg-white/10"
                >
                  <Icon name="user" size="sm" />
                  <span>{{ t('nav.profile') }}</span>
                </router-link>
                <button
                  v-if="showOnboardingButton"
                  type="button"
                  @click="handleReplayGuide"
                  class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-dark-200 dark:hover:bg-white/10"
                >
                  <Icon name="questionCircle" size="sm" />
                  <span>{{ t('onboarding.restartTour') }}</span>
                </button>
                <button
                  type="button"
                  @click="handleLogout"
                  class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                  <span>{{ t('nav.logout') }}</span>
                </button>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAdminSettingsStore, useAppStore, useAuthStore, useOnboardingStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import { resolveRouteMetaKeys } from '@/router/title'
import { resolveSiteBillingMode } from '@/utils/siteBillingMode'
import { useLidarBackground } from '@/composables/useLidarBackground'
import { useLayoutMode } from '@/composables/useLayoutMode'
import { useCommandPalette } from '@/composables/useSpatialNavigation'
import SpatialNavIsland from './SpatialNavIsland.vue'
import AnnouncementBell from '@/components/common/AnnouncementBell.vue'
import ColorThemePicker from '@/components/common/ColorThemePicker.vue'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import SubscriptionProgressMini from '@/components/common/SubscriptionProgressMini.vue'
import Icon from '@/components/icons/Icon.vue'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const appStore = useAppStore()
const authStore = useAuthStore()
const adminSettingsStore = useAdminSettingsStore()
const onboardingStore = useOnboardingStore()
const { lidarBgEnabled, toggleLidarBg } = useLidarBackground()
const { layoutMode, toggleLayoutMode } = useLayoutMode()
const { openCommandPalette } = useCommandPalette()

const user = computed(() => authStore.user)
const dropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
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

function toggleDropdown() {
  dropdownOpen.value = !dropdownOpen.value
}

function closeDropdown() {
  dropdownOpen.value = false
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
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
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
