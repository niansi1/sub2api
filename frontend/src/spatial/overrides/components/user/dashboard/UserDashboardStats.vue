<template>
  <!-- Asymmetric 12-Col Personal Spatial Telemetry Deck -->
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    <!-- Left 5 Cols (Standard Mode): Spatial Balance & Spend Vault -->
    <LiquidGlassSurface
      v-if="!isSimple"
      variant="sheet"
      :interactive="false"
      class="flex flex-col justify-between p-6 lg:col-span-5"
    >
      <div>
        <div class="flex items-center justify-between">
          <span class="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-600 dark:text-primary-300">
            01 // {{ t('dashboard.balance') }}
          </span>
          <span class="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-300">
            {{ t('common.available') }}
          </span>
        </div>

        <p class="lg-hero-title mt-3 font-mono text-4xl font-bold tabular-nums tracking-[-0.04em] sm:text-[2.6rem]">
          ${{ formatBalance(balance) }}
        </p>

        <div class="mt-5 grid grid-cols-2 gap-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
              {{ t('dashboard.todayCost') }}
            </p>
            <p class="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
              <span class="text-primary-600 dark:text-primary-300" :title="t('dashboard.actual')">
                ${{ formatCost(stats?.today_actual_cost || 0) }}
              </span>
              <span class="text-[11px] font-normal text-slate-400 dark:text-dark-400" :title="t('dashboard.standard')">
                / ${{ formatCost(stats?.today_cost || 0) }}
              </span>
            </p>
          </div>

          <div>
            <p class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
              {{ t('common.total') }}
            </p>
            <p class="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
              <span class="text-primary-600 dark:text-primary-300" :title="t('dashboard.actual')">
                ${{ formatCost(stats?.total_actual_cost || 0) }}
              </span>
              <span class="text-[11px] font-normal text-slate-400 dark:text-dark-400" :title="t('dashboard.standard')">
                / ${{ formatCost(stats?.total_cost || 0) }}
              </span>
            </p>
          </div>
        </div>
      </div>

      <!-- Integrated API Keys Health Strip -->
      <div class="mt-5 flex items-center justify-between rounded-2xl bg-black/[0.035] px-4 py-2.5 ring-1 ring-black/[0.05] dark:bg-black/30 dark:ring-white/[0.08]">
        <div class="flex items-center gap-2.5">
          <Icon name="key" size="sm" class="text-primary-500 dark:text-primary-300" />
          <span class="text-xs font-medium text-slate-700 dark:text-dark-200">{{ t('dashboard.apiKeys') }}</span>
        </div>
        <div class="flex items-baseline gap-2 font-mono">
          <span class="text-base font-bold tabular-nums text-slate-900 dark:text-white">{{ stats?.total_api_keys || 0 }}</span>
          <span class="text-[11px] text-emerald-600 dark:text-emerald-400">
            {{ stats?.active_api_keys || 0 }} {{ t('common.active') }}
          </span>
        </div>
      </div>
    </LiquidGlassSurface>

    <!-- Right 7 Cols (or 12 Cols in simple mode): Token Telemetry & Performance HUD -->
    <LiquidGlassSurface
      variant="sheet"
      :interactive="false"
      class="flex flex-col justify-between p-6"
      :class="isSimple ? 'lg:col-span-12' : 'lg:col-span-7'"
    >
      <!-- Dual Token Breakdowns -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-black/[0.07] dark:sm:divide-white/[0.08]">
        <!-- Today Tokens -->
        <div class="sm:pr-5">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-dark-300">
              {{ t('dashboard.todayTokens') }}
            </span>
            <span class="rounded-full bg-primary-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-700 dark:bg-primary-400/20 dark:text-primary-200">
              {{ stats?.today_requests || 0 }} {{ t('dashboard.todayRequests') }}
            </span>
          </div>
          <p class="mt-2 font-mono text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
            {{ formatTokens(stats?.today_tokens || 0) }}
          </p>
          <p class="mt-2 font-mono text-[11px] text-slate-500 dark:text-dark-300">
            {{ t('dashboard.input') }} {{ formatTokens(stats?.today_input_tokens || 0) }}
            · {{ t('dashboard.output') }} {{ formatTokens(stats?.today_output_tokens || 0) }}
            · {{ t('dashboard.cache') }} {{ formatTokens((stats?.today_cache_creation_tokens || 0) + (stats?.today_cache_read_tokens || 0)) }}
          </p>
        </div>

        <!-- Total Tokens -->
        <div class="sm:pl-5">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-dark-300">
              {{ t('dashboard.totalTokens') }}
            </span>
            <span class="font-mono text-[10px] text-slate-500 dark:text-dark-400">
              {{ t('common.total') }}: {{ formatNumber(stats?.total_requests || 0) }}
            </span>
          </div>
          <p class="mt-2 font-mono text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
            {{ formatTokens(stats?.total_tokens || 0) }}
          </p>
          <p class="mt-2 font-mono text-[11px] text-slate-500 dark:text-dark-300">
            {{ t('dashboard.input') }} {{ formatTokens(stats?.total_input_tokens || 0) }}
            · {{ t('dashboard.output') }} {{ formatTokens(stats?.total_output_tokens || 0) }}
            · {{ t('dashboard.cache') }} {{ formatTokens((stats?.total_cache_creation_tokens || 0) + (stats?.total_cache_read_tokens || 0)) }}
          </p>
        </div>
      </div>

      <!-- Bottom Recessed HUD Instrument Strip -->
      <div
        class="mt-6 grid gap-2.5 rounded-2xl bg-black/[0.035] p-3 ring-1 ring-black/[0.05] dark:bg-black/30 dark:ring-white/[0.08]"
        :class="isSimple ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'"
      >
        <div v-if="isSimple" class="px-2.5 py-1.5">
          <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">{{ t('dashboard.apiKeys') }}</p>
          <p class="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">{{ stats?.total_api_keys || 0 }}</p>
          <p class="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">{{ stats?.active_api_keys || 0 }} {{ t('common.active') }}</p>
        </div>

        <div class="px-2.5 py-1.5">
          <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">RPM</p>
          <p class="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">{{ formatTokens(stats?.rpm || 0) }}</p>
          <p class="font-mono text-[10px] text-slate-500 dark:text-dark-400">{{ t('dashboard.performance') }}</p>
        </div>

        <div class="px-2.5 py-1.5">
          <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">TPM</p>
          <p class="mt-1 font-mono text-xl font-bold tabular-nums text-primary-600 dark:text-primary-300">{{ formatTokens(stats?.tpm || 0) }}</p>
          <p class="font-mono text-[10px] text-slate-500 dark:text-dark-400">tokens/min</p>
        </div>

        <div class="px-2.5 py-1.5">
          <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">{{ t('dashboard.avgResponse') }}</p>
          <p class="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">{{ formatDuration(stats?.average_duration_ms || 0) }}</p>
          <p class="font-mono text-[10px] text-slate-500 dark:text-dark-400">{{ t('dashboard.averageTime') }}</p>
        </div>
      </div>
    </LiquidGlassSurface>
  </div>

  <!-- Row 2: Per-platform Telemetry & Quota Matrix -->
  <LiquidGlassSurface
    v-if="!isSimple && platformCards.length > 0"
    variant="sheet"
    :interactive="false"
    class="p-5"
  >
    <div class="mb-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-primary-400 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
        <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">{{ t('dashboard.platformBreakdown') }}</h3>
      </div>
      <span class="rounded-full bg-black/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-white/[0.06] dark:text-dark-300">
        {{ t('dashboard.platformCount', { count: platformCount }) }}
      </span>
    </div>

    <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="item in platformCards"
        :key="item.platform"
        data-testid="platform-card"
        :data-platform="item.platform"
        :class="[
          'rounded-2xl border p-4 transition-all',
          item.isOther
            ? 'border-dashed border-black/15 bg-black/[0.02] dark:border-white/15 dark:bg-white/[0.03]'
            : 'border-white/60 bg-white/45 dark:border-white/12 dark:bg-white/[0.04]'
        ]"
      >
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold text-slate-900 dark:text-white">
            {{ item.isOther ? t('dashboard.platformOther') : platformLabel(item.platform) }}
          </span>
          <span class="font-mono text-sm font-semibold tabular-nums text-primary-600 dark:text-primary-300" :title="t('dashboard.actual')">
            ${{ formatCost(item.total_actual_cost) }}
          </span>
        </div>

        <div class="mt-2.5 space-y-1 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 dark:text-dark-400">{{ t('dashboard.todayCost') }}</span>
            <span class="font-mono tabular-nums text-slate-900 dark:text-white">${{ formatCost(item.today_actual_cost) }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500 dark:text-dark-400">{{ t('dashboard.requests') }}</span>
            <span class="font-mono tabular-nums text-slate-700 dark:text-dark-200">
              {{ item.total_requests > 0 ? formatNumber(item.total_requests) : '-' }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500 dark:text-dark-400">{{ t('dashboard.tokens') }}</span>
            <span class="font-mono tabular-nums text-slate-700 dark:text-dark-200">
              {{ item.total_tokens > 0 ? formatTokens(item.total_tokens) : '-' }}
            </span>
          </div>
        </div>

        <!-- Quota Windows -->
        <div v-if="hasAnyLimit(item.quota) && !item.isOther" class="mt-3 space-y-1.5 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]">
          <p class="font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-dark-400">
            {{ t('dashboard.platformQuota.title') }}
          </p>
          <template v-for="w in (['daily', 'weekly', 'monthly'] as const)" :key="w">
            <div v-if="quotaVal(item.quota, `${w}_limit_usd`) != null" class="space-y-0.5">
              <template v-if="(quotaVal(item.quota, `${w}_limit_usd`) as number) === 0">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-600 dark:text-dark-300">{{ t(`dashboard.platformQuota.${w}`) }}</span>
                  <span class="font-mono text-rose-500">{{ t('dashboard.platformQuota.disabled') }}</span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div class="h-full w-full rounded-full bg-rose-500" />
                </div>
              </template>
              <template v-else>
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-600 dark:text-dark-300">{{ t(`dashboard.platformQuota.${w}`) }}</span>
                  <span class="font-mono tabular-nums text-slate-700 dark:text-dark-200">
                    ${{ formatUsd((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0) }} / ${{ formatUsd(quotaVal(item.quota, `${w}_limit_usd`) as number) }}
                  </span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="quotaBarClass(calcPercent((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0, quotaVal(item.quota, `${w}_limit_usd`) as number))"
                    :style="{ width: calcPercent((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0, quotaVal(item.quota, `${w}_limit_usd`) as number) + '%' }"
                  />
                </div>
                <p v-if="quotaVal(item.quota, `${w}_window_resets_at`)" class="font-mono text-[10px] text-slate-400 dark:text-dark-400">
                  {{ t('dashboard.platformQuota.resetsAt', { time: formatResetTime(quotaVal(item.quota, `${w}_window_resets_at`) as string) }) }}
                </p>
              </template>
            </div>
          </template>
        </div>
      </div>
    </div>
  </LiquidGlassSurface>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import LiquidGlassSurface from '../../../../components/LiquidGlassSurface.vue'
import Icon from '@/components/icons/Icon.vue'
import type { PlatformDashboardStats, UserDashboardStats as UserStatsType } from '@/api/usage'
import type { PlatformQuotaItem } from '@/types'

interface FusedPlatformCard {
  platform: string
  total_actual_cost: number
  today_actual_cost: number
  total_requests: number
  total_tokens: number
  isOther?: boolean
  quota?: PlatformQuotaItem
}

const props = defineProps<{
  stats: UserStatsType
  balance: number
  isSimple: boolean
  platformQuotas?: PlatformQuotaItem[] | null
}>()
const { t } = useI18n()

const PLATFORM_LABELS: Record<string, string> = {
  anthropic: 'Claude',
  openai: 'OpenAI',
  gemini: 'Gemini',
  antigravity: 'Antigravity',
  grok: 'Grok',
  kimi: 'Kimi',
  zhipu: 'Zhipu GLM',
  deepseek: 'DeepSeek',
  minimax: 'MiniMax',
  typesafe: 'TypeSafe / Jev'
}

const platformLabel = (p: string) => PLATFORM_LABELS[p] ?? p

const OTHER_THRESHOLD = 0.0001
const platformCards = computed<FusedPlatformCard[]>(() => {
  const byPlat = new Map<string, PlatformDashboardStats>()
  for (const item of props.stats?.by_platform ?? []) byPlat.set(item.platform, item)

  const byQuota = new Map<string, PlatformQuotaItem>()
  for (const q of props.platformQuotas ?? []) byQuota.set(q.platform, q)

  const platforms = new Set<string>(byPlat.keys())
  for (const [platform, q] of byQuota) {
    if (hasAnyLimit(q)) platforms.add(platform)
  }

  const PLATFORM_ORDER = ['anthropic', 'openai', 'gemini', 'antigravity', 'grok', 'typesafe']
  const cards: FusedPlatformCard[] = []

  for (const p of platforms) {
    const stat = byPlat.get(p)
    cards.push({
      platform: p,
      total_actual_cost: stat?.total_actual_cost ?? 0,
      today_actual_cost: stat?.today_actual_cost ?? 0,
      total_requests: stat?.total_requests ?? 0,
      total_tokens: stat?.total_tokens ?? 0,
      quota: byQuota.get(p)
    })
  }

  cards.sort((a, b) => {
    const ai = PLATFORM_ORDER.indexOf(a.platform)
    const bi = PLATFORM_ORDER.indexOf(b.platform)
    if (ai === -1 && bi === -1) return a.platform.localeCompare(b.platform)
    if (ai === -1) return 1
    if (bi === -1) return -1
    return ai - bi
  })

  const total = props.stats?.total_actual_cost ?? 0
  const today = props.stats?.today_actual_cost ?? 0
  const sumTotal = cards.reduce((s, c) => s + c.total_actual_cost, 0)
  const sumToday = cards.reduce((s, c) => s + c.today_actual_cost, 0)
  const diffTotal = Math.max(0, total - sumTotal)
  const diffToday = Math.max(0, today - sumToday)

  if (diffTotal > OTHER_THRESHOLD || diffToday > OTHER_THRESHOLD) {
    cards.push({
      platform: '__other__',
      total_actual_cost: diffTotal,
      today_actual_cost: diffToday,
      total_requests: 0,
      total_tokens: 0,
      isOther: true
    })
  }

  return cards
})

const platformCount = computed(() => platformCards.value.filter((c) => !c.isOther).length)

type QuotaWindow = 'daily' | 'weekly' | 'monthly'
type QuotaField = `${QuotaWindow}_limit_usd` | `${QuotaWindow}_usage_usd` | `${QuotaWindow}_window_resets_at`

function quotaVal(q: PlatformQuotaItem | undefined, key: QuotaField): PlatformQuotaItem[QuotaField] {
  return q?.[key]
}

function hasAnyLimit(q: PlatformQuotaItem | undefined): boolean {
  if (!q) return false
  return q.daily_limit_usd != null || q.weekly_limit_usd != null || q.monthly_limit_usd != null
}

function calcPercent(usage: number, limit: number): number {
  if (!limit || limit <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((usage / limit) * 100)))
}

function quotaBarClass(p: number): string {
  if (p >= 95) return 'bg-rose-500'
  if (p >= 75) return 'bg-amber-500'
  return 'bg-emerald-500'
}

const usdFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})
function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return '0.00'
  return usdFormatter.format(n)
}

function formatResetTime(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(undefined, {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

const formatBalance = (b: number) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(b)

const formatNumber = (n: number) => n.toLocaleString()
const formatCost = (c: number) => c.toFixed(4)
const formatTokens = (val: number) => {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`
  return val.toString()
}
const formatDuration = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms.toFixed(0)}ms`)
</script>
