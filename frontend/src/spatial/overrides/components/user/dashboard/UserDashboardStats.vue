<template>
  <!-- Asymmetric 12-Col Personal Spatial Telemetry Deck -->
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    <!-- Left 5 Cols (Standard Mode): Spatial Balance & Spend Vault -->
    <SpatialBentoCard
      v-if="!isSimple"
      variant="elevated"
      padding="lg"
      :interactive="false"
      :spotlight="false"
      class="flex flex-col justify-between lg:col-span-5"
    >
      <div>
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-600 dark:text-primary-300">
            01 // {{ t('dashboard.balance') }}
          </span>
          <SpatialStatusPill tone="ok" size="xs" mono>
            {{ t('common.available') }}
          </SpatialStatusPill>
        </div>

        <p class="lg-hero-title sp-tabular mt-3 font-mono text-4xl font-bold tracking-[-0.04em] sm:text-[2.6rem]">
          ${{ formatBalance(balance) }}
        </p>

        <div class="mt-5 grid grid-cols-2 gap-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-400">
              {{ t('dashboard.todayCost') }}
            </p>
            <p class="sp-tabular mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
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
            <p class="sp-tabular mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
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

      <!-- Integrated API Keys Health Strip (recessed non-blurred sub-bar) -->
      <div class="mt-5 flex items-center justify-between rounded-2xl bg-black/[0.035] px-4 py-2.5 ring-1 ring-black/[0.05] dark:bg-black/30 dark:ring-white/[0.08]">
        <div class="flex items-center gap-2.5">
          <Icon name="key" size="sm" class="text-primary-500 dark:text-primary-300" />
          <span class="text-xs font-medium text-slate-700 dark:text-dark-200">{{ t('dashboard.apiKeys') }}</span>
        </div>
        <div class="sp-tabular flex items-center gap-2 font-mono">
          <span class="text-base font-bold text-slate-900 dark:text-white">
            {{ stats?.total_api_keys || 0 }}
          </span>
          <SpatialStatusPill tone="ok" size="xs" mono :dot="false">
            {{ stats?.active_api_keys || 0 }} {{ t('common.active') }}
          </SpatialStatusPill>
        </div>
      </div>
    </SpatialBentoCard>

    <!-- Right 7 Cols (or 12 Cols in simple mode): OCULI KPI Telemetry Grid -->
    <div
      class="flex flex-col gap-4"
      :class="isSimple ? 'lg:col-span-12' : 'lg:col-span-7'"
    >
      <!-- Dual Primary Token KPIs -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SpatialKpiCard
          index="02"
          :label="t('dashboard.todayTokens')"
          :value="formatTokens(stats?.today_tokens || 0)"
          size="lg"
          padding="md"
          tone="accent"
        >
          <template #badge>
            <SpatialStatusPill tone="info" size="xs" mono :dot="false">
              {{ stats?.today_requests || 0 }} {{ t('dashboard.todayRequests') }}
            </SpatialStatusPill>
          </template>
          <template #subline>
            <span class="sp-tabular truncate">
              {{ t('dashboard.input') }} {{ formatTokens(stats?.today_input_tokens || 0) }}
              · {{ t('dashboard.output') }} {{ formatTokens(stats?.today_output_tokens || 0) }}
              · {{ t('dashboard.cache') }}
              {{ formatTokens((stats?.today_cache_creation_tokens || 0) + (stats?.today_cache_read_tokens || 0)) }}
            </span>
          </template>
        </SpatialKpiCard>

        <SpatialKpiCard
          index="03"
          :label="t('dashboard.totalTokens')"
          :value="formatTokens(stats?.total_tokens || 0)"
          size="lg"
          padding="md"
          tone="info"
        >
          <template #badge>
            <SpatialStatusPill tone="neutral" size="xs" mono :dot="false">
              {{ t('common.total') }}: {{ formatNumber(stats?.total_requests || 0) }}
            </SpatialStatusPill>
          </template>
          <template #subline>
            <span class="sp-tabular truncate">
              {{ t('dashboard.input') }} {{ formatTokens(stats?.total_input_tokens || 0) }}
              · {{ t('dashboard.output') }} {{ formatTokens(stats?.total_output_tokens || 0) }}
              · {{ t('dashboard.cache') }}
              {{ formatTokens((stats?.total_cache_creation_tokens || 0) + (stats?.total_cache_read_tokens || 0)) }}
            </span>
          </template>
        </SpatialKpiCard>
      </div>

      <!-- Compact Live Performance KPI Strip -->
      <div
        class="grid gap-3.5"
        :class="isSimple ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'"
      >
        <SpatialKpiCard
          v-if="isSimple"
          :label="t('dashboard.apiKeys')"
          :value="stats?.total_api_keys || 0"
          :progress="ratioPercent(stats?.active_api_keys || 0, stats?.total_api_keys || 0)"
          size="sm"
          tone="ok"
        >
          <template #subline>
            <span class="sp-tabular text-emerald-600 dark:text-emerald-400">
              {{ stats?.active_api_keys || 0 }} {{ t('common.active') }}
            </span>
          </template>
        </SpatialKpiCard>

        <SpatialKpiCard
          label="RPM"
          :value="formatTokens(stats?.rpm || 0)"
          :subline="t('dashboard.performance')"
          size="sm"
          tone="accent"
        />

        <SpatialKpiCard
          label="TPM"
          :value="formatTokens(stats?.tpm || 0)"
          :subline="st('dashboard.tokensPerMin')"
          size="sm"
          tone="info"
        />

        <SpatialKpiCard
          :label="t('dashboard.avgResponse')"
          :value="formatDuration(stats?.average_duration_ms || 0)"
          :subline="t('dashboard.averageTime')"
          size="sm"
          tone="neutral"
        />
      </div>
    </div>
  </div>

  <!-- Row 2: Per-platform Telemetry & Quota Matrix -->
  <SpatialBentoCard
    v-if="!isSimple && platformCards.length > 0"
    variant="elevated"
    padding="md"
    :interactive="false"
    :spotlight="false"
  >
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-primary-500"></span>
        <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          {{ t('dashboard.platformBreakdown') }}
        </h3>
      </div>
      <SpatialStatusPill tone="info" size="xs" mono :dot="false">
        {{ t('dashboard.platformCount', { count: platformCount }) }}
      </SpatialStatusPill>
    </div>

    <!-- Scannable Platform Spend Share Bar List (shown when multiple platforms have spend) -->
    <div
      v-if="platformShareItems.length > 1"
      class="mb-4 rounded-2xl border border-black/[0.06] bg-black/[0.02] p-3.5 dark:border-white/[0.08] dark:bg-black/20"
    >
      <p class="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-dark-400">
        {{ st('dashboard.platformShareTitle') }}
      </p>
      <SpatialBarList
        :items="platformShareItems"
        scale-mode="sum"
        tone="accent"
        compact
      />
    </div>

    <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="item in platformCards"
        :key="item.platform"
        data-testid="platform-card"
        :data-platform="item.platform"
        :class="[
          'rounded-2xl border p-4 transition-colors',
          item.isOther
            ? 'border-dashed border-black/15 bg-black/[0.02] dark:border-white/15 dark:bg-white/[0.03]'
            : 'border-black/[0.07] bg-white/55 dark:border-white/12 dark:bg-white/[0.04]'
        ]"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="truncate text-sm font-semibold text-slate-900 dark:text-white">
            {{ item.isOther ? t('dashboard.platformOther') : platformLabel(item.platform) }}
          </span>
          <span
            class="sp-tabular font-mono text-sm font-semibold text-primary-600 dark:text-primary-300"
            :title="t('dashboard.actual')"
          >
            ${{ formatCost(item.total_actual_cost) }}
          </span>
        </div>

        <div class="mt-2.5 space-y-1 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 dark:text-dark-400">{{ t('dashboard.todayCost') }}</span>
            <span class="sp-tabular font-mono text-slate-900 dark:text-white">
              ${{ formatCost(item.today_actual_cost) }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500 dark:text-dark-400">{{ t('dashboard.requests') }}</span>
            <span class="sp-tabular font-mono text-slate-700 dark:text-dark-200">
              {{ item.total_requests > 0 ? formatNumber(item.total_requests) : '-' }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500 dark:text-dark-400">{{ t('dashboard.tokens') }}</span>
            <span class="sp-tabular font-mono text-slate-700 dark:text-dark-200">
              {{ item.total_tokens > 0 ? formatTokens(item.total_tokens) : '-' }}
            </span>
          </div>
        </div>

        <!-- Quota Windows -->
        <div
          v-if="hasAnyLimit(item.quota) && !item.isOther"
          class="mt-3 space-y-1.5 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]"
        >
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
                  <span class="sp-tabular font-mono text-slate-700 dark:text-dark-200">
                    ${{ formatUsd((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0) }} /
                    ${{ formatUsd(quotaVal(item.quota, `${w}_limit_usd`) as number) }}
                  </span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="quotaBarClass(calcPercent((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0, quotaVal(item.quota, `${w}_limit_usd`) as number))"
                    :style="{ width: calcPercent((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0, quotaVal(item.quota, `${w}_limit_usd`) as number) + '%' }"
                  />
                </div>
                <p
                  v-if="quotaVal(item.quota, `${w}_window_resets_at`)"
                  class="sp-tabular font-mono text-[10px] text-slate-400 dark:text-dark-400"
                >
                  {{ t('dashboard.platformQuota.resetsAt', { time: formatResetTime(quotaVal(item.quota, `${w}_window_resets_at`) as string) }) }}
                </p>
              </template>
            </div>
          </template>
        </div>
      </div>
    </div>
  </SpatialBentoCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import type { PlatformDashboardStats, UserDashboardStats as UserStatsType } from '@/api/usage'
import type { PlatformQuotaItem } from '@/types'
import { SpatialBentoCard, SpatialStatusPill } from '../../../../components/primitives'
import SpatialKpiCard from '../../../../components/dashboard/SpatialKpiCard.vue'
import SpatialBarList, { type SpatialBarListItem } from '../../../../components/dashboard/SpatialBarList.vue'
import { useSpatialI18n } from '../../../../locales'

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
const { st } = useSpatialI18n()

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

const PLATFORM_COLORS: Record<string, string> = {
  anthropic: '#f97316',
  openai: '#10b981',
  gemini: '#38bdf8',
  antigravity: '#818cf8',
  grok: '#ec4899',
  typesafe: '#a855f7',
  __other__: '#94a3b8'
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

const platformShareItems = computed<SpatialBarListItem[]>(() => {
  return platformCards.value
    .filter((card) => card.total_actual_cost > 0)
    .sort((a, b) => b.total_actual_cost - a.total_actual_cost)
    .map((card) => ({
      id: card.platform,
      label: card.isOther ? t('dashboard.platformOther') : platformLabel(card.platform),
      value: card.total_actual_cost,
      valueText: `$${formatCost(card.total_actual_cost)}`,
      meta: card.total_tokens > 0 ? `${formatTokens(card.total_tokens)} ${st('dashboard.tokensShort')}` : undefined,
      color: PLATFORM_COLORS[card.platform],
      disabled: card.isOther
    }))
})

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

function ratioPercent(part: number, total: number): number {
  if (!total || total <= 0) return 0
  return Math.min(100, Math.max(4, Math.round((part / total) * 100)))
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
