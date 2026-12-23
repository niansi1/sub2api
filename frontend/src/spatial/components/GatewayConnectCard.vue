<template>
  <SpatialBentoCard
    variant="glass"
    padding="md"
    :interactive="true"
    :spotlight="true"
  >
    <div class="flex items-center justify-between gap-2">
      <SpatialStatusPill tone="ok" size="xs" mono :pulse="!liteMode">
        {{ st('prism.endpointLabel') }}
      </SpatialStatusPill>

      <SpatialStatusPill
        data-testid="gateway-endpoint-scheme"
        :tone="isHttps ? 'info' : 'warn'"
        size="xs"
        mono
        :dot="false"
      >
        {{ schemeLabel }}
      </SpatialStatusPill>
    </div>

    <!-- Copyable Base URL Bar -->
    <div
      class="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-black/[0.07] bg-white/75 px-3 py-2 dark:border-white/10 dark:bg-black/30"
    >
      <code
        data-testid="gateway-endpoint-url"
        class="sp-tabular min-w-0 flex-1 truncate font-mono text-xs font-medium text-slate-800 dark:text-dark-100"
        :title="gatewayBaseUrl"
      >
        {{ gatewayBaseUrl }}
      </code>
      <button
        type="button"
        data-testid="gateway-copy-endpoint"
        @click="copyBaseUrl"
        class="sp-focus-ring inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-500/12 px-2.5 py-1 text-[11px] font-semibold text-primary-700 transition-colors hover:bg-primary-500/20 dark:bg-primary-400/18 dark:text-primary-200 dark:hover:bg-primary-400/28"
      >
        <Icon :name="copied ? 'check' : 'copy'" size="xs" :class="copied ? 'text-emerald-500' : ''" />
        <span>{{ copied ? st('prism.endpointCopied') : st('prism.copyEndpoint') }}</span>
      </button>
    </div>

    <!-- Supported Native Protocol Pills -->
    <div class="mt-3 flex flex-wrap items-center gap-1.5">
      <span
        v-for="item in protocols"
        :key="item.id"
        class="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-2.5 py-1 font-mono text-[10px] font-medium text-slate-700 ring-1 ring-black/[0.06] dark:bg-white/[0.06] dark:text-dark-200 dark:ring-white/10"
      >
        <ProviderGlyph :provider="item.id" size="sm" />
        <span>{{ item.path }}</span>
      </span>
    </div>

    <template #footer>
      <button
        type="button"
        data-testid="gateway-open-keys"
        @click="router.push('/keys')"
        class="sp-focus-ring flex w-full items-center justify-between rounded-xl border border-black/[0.07] bg-white/70 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
      >
        <span class="inline-flex items-center gap-2">
          <Icon name="key" size="xs" class="text-primary-600 dark:text-primary-300" />
          <span>{{ st('prism.openKeys') }}</span>
        </span>
        <Icon name="chevronRight" size="xs" class="text-slate-400" />
      </button>
    </template>
  </SpatialBentoCard>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '@/components/icons/Icon.vue'
import { useAppStore } from '@/stores'
import { SpatialBentoCard, SpatialStatusPill } from './primitives'
import ProviderGlyph from './ProviderGlyph.vue'
import { usePerformanceMode } from '../composables/usePerformanceMode'
import { useSpatialI18n } from '../locales'
import { copyTextToClipboard, normalizeGatewayBaseUrl } from '../utils/gateway'

const router = useRouter()
const appStore = useAppStore()
const { st } = useSpatialI18n()
const { liteMode } = usePerformanceMode()

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const protocols = [
  { id: 'claude' as const, path: '/v1/messages' },
  { id: 'gpt' as const, path: '/v1/chat' },
  { id: 'gemini' as const, path: '/v1beta' }
]

const gatewayBaseUrl = computed(() => {
  const configured = appStore.cachedPublicSettings?.api_base_url || appStore.apiBaseUrl || ''
  return normalizeGatewayBaseUrl(configured)
})

const isHttps = computed(() => !gatewayBaseUrl.value.toLowerCase().startsWith('http://'))

const schemeLabel = computed(() => (isHttps.value ? 'HTTPS' : 'HTTP'))

async function copyBaseUrl() {
  const ok = await copyTextToClipboard(gatewayBaseUrl.value)
  if (!ok) {
    copied.value = false
    return
  }
  copied.value = true
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 1800)
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>
