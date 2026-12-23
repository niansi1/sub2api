<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Loading State -->
      <div v-if="loading" class="flex items-center justify-center py-16">
        <LoadingSpinner />
      </div>

      <template v-else-if="stats">
        <!-- ROW 1: 12-Col Asymmetric Telemetry Command Deck (7 + 5) -->
        <section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <!-- Left 7 Cols: Optical Gateway Throughput & Cost Command Stage -->
          <SpatialBentoCard
            variant="elevated"
            padding="lg"
            :interactive="false"
            :spotlight="false"
            class="flex flex-col justify-between lg:col-span-7"
          >
            <!-- Top Status Strip -->
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
              <SpatialStatusPill tone="info" size="xs" mono :pulse="!liteMode">
                {{ st('cockpit.telemetryStream') }}
              </SpatialStatusPill>

              <div class="flex items-center gap-2">
                <SpatialStatusPill tone="ok" size="xs" mono>
                  {{ stats.active_users }} {{ t('admin.dashboard.activeUsers') }}
                </SpatialStatusPill>
                <button
                  type="button"
                  @click="loadDashboardStats"
                  :disabled="chartsLoading"
                  class="sp-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/75 text-slate-600 ring-1 ring-black/8 transition-colors hover:bg-white hover:text-slate-900 dark:bg-white/[0.07] dark:text-dark-200 dark:ring-white/15 dark:hover:bg-white/15 dark:hover:text-white"
                  :title="t('common.refresh')"
                >
                  <Icon name="refresh" size="xs" :class="{ 'animate-spin': chartsLoading && !liteMode }" />
                </button>
              </div>
            </div>

            <!-- Monumental Dual Metric Readouts -->
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-black/[0.07] dark:sm:divide-white/[0.08]">
              <!-- Total Tokens & Lifetime Spend -->
              <div class="sm:pr-6">
                <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-dark-300">
                  01 // {{ t('admin.dashboard.totalTokens') }}
                </p>
                <p class="lg-hero-title sp-tabular mt-2 font-mono text-4xl font-bold tracking-[-0.04em] sm:text-[2.75rem] sm:leading-none">
                  {{ formatTokens(stats.total_tokens) }}
                </p>
                <div class="sp-tabular mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  <span
                    class="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300"
                    :title="t('admin.dashboard.actual')"
                  >
                    ${{ formatCost(stats.total_actual_cost) }}
                  </span>
                  <span
                    class="rounded-full bg-amber-500/12 px-2.5 py-0.5 text-amber-700 dark:text-amber-300"
                    :title="t('admin.dashboard.accountCost')"
                  >
                    ${{ formatCost(stats.total_account_cost) }}
                  </span>
                  <span
                    class="rounded-full bg-black/[0.04] px-2.5 py-0.5 text-slate-500 dark:bg-white/[0.06] dark:text-dark-300"
                    :title="t('admin.dashboard.standard')"
                  >
                    ${{ formatCost(stats.total_cost) }}
                  </span>
                </div>
              </div>

              <!-- Today Tokens & Requests -->
              <div class="sm:pl-6">
                <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-dark-300">
                  02 // {{ t('admin.dashboard.todayTokens') }} · {{ t('admin.dashboard.todayRequests') }}
                </p>
                <div class="mt-2 flex items-baseline gap-3">
                  <p class="sp-tabular font-mono text-3xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white sm:text-4xl">
                    {{ formatTokens(stats.today_tokens) }}
                  </p>
                  <SpatialStatusPill tone="info" size="xs" mono :dot="false">
                    {{ stats.today_requests }} {{ st('dashboard.requestsShort') }}
                  </SpatialStatusPill>
                </div>
                <div class="sp-tabular mt-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <div class="flex items-center gap-1.5">
                    <span class="text-emerald-600 dark:text-emerald-400" :title="t('admin.dashboard.actual')">
                      ${{ formatCost(stats.today_actual_cost) }}
                    </span>
                    <span class="opacity-35">/</span>
                    <span class="text-amber-600 dark:text-amber-400" :title="t('admin.dashboard.accountCost')">
                      ${{ formatCost(stats.today_account_cost) }}
                    </span>
                    <span class="opacity-35">/</span>
                    <span class="text-slate-500 dark:text-dark-400" :title="t('admin.dashboard.standard')">
                      ${{ formatCost(stats.today_cost) }}
                    </span>
                  </div>
                  <span class="text-slate-500 dark:text-dark-400">
                    {{ t('common.total') }} {{ formatNumber(stats.total_requests) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Recessed 4-Instrument Live HUD Rail -->
            <div class="mt-7 grid grid-cols-2 gap-2.5 rounded-2xl bg-black/[0.035] p-3 ring-1 ring-black/[0.05] dark:bg-black/30 dark:ring-white/[0.08] sm:grid-cols-4">
              <div class="rounded-xl px-3 py-2">
                <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">
                  RPM
                </p>
                <p class="sp-tabular mt-1 font-mono text-xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white">
                  {{ formatTokens(stats.rpm) }}
                </p>
                <p class="mt-0.5 text-[10px] text-primary-600 dark:text-primary-300">
                  {{ t('admin.dashboard.performance') }}
                </p>
              </div>

              <div class="rounded-xl px-3 py-2">
                <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">
                  TPM
                </p>
                <p class="sp-tabular mt-1 font-mono text-xl font-bold tracking-[-0.03em] text-primary-600 dark:text-primary-300">
                  {{ formatTokens(stats.tpm) }}
                </p>
                <p class="mt-0.5 text-[10px] text-slate-500 dark:text-dark-400">
                  {{ st('dashboard.tokensPerMin') }}
                </p>
              </div>

              <div class="rounded-xl px-3 py-2">
                <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">
                  {{ t('admin.dashboard.avgResponse') }}
                </p>
                <p class="sp-tabular mt-1 font-mono text-xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white">
                  {{ formatDuration(stats.average_duration_ms) }}
                </p>
                <p class="mt-0.5 text-[10px] text-slate-500 dark:text-dark-400">
                  {{ st('dashboard.meanLatency') }}
                </p>
              </div>

              <div class="rounded-xl px-3 py-2">
                <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">
                  {{ t('admin.dashboard.activeUsers') }}
                </p>
                <p class="sp-tabular mt-1 font-mono text-xl font-bold tracking-[-0.03em] text-emerald-600 dark:text-emerald-400">
                  {{ stats.active_users }}
                </p>
                <p class="sp-tabular mt-0.5 text-[10px] text-slate-500 dark:text-dark-400">
                  / {{ formatNumber(stats.total_users) }} {{ t('common.total') }}
                </p>
              </div>
            </div>
          </SpatialBentoCard>

          <!-- Right 5 Cols: Optical Pool Health Card + 3-Cell OCULI KPI Fleet Rack -->
          <div class="flex flex-col gap-4 lg:col-span-5">
            <OpticalPoolHealthCard :stats="stats" class="flex-1" />

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <!-- API Keys KPI -->
              <SpatialKpiCard
                :label="t('admin.dashboard.apiKeys')"
                :value="stats.total_api_keys"
                :progress="ratioPercent(stats.active_api_keys, stats.total_api_keys)"
                size="md"
                tone="accent"
              >
                <template #subline>
                  <span class="sp-tabular truncate text-emerald-600 dark:text-emerald-400">
                    {{ stats.active_api_keys }} {{ t('common.active') }}
                  </span>
                </template>
              </SpatialKpiCard>

              <!-- Service Accounts KPI -->
              <SpatialKpiCard
                :label="t('admin.dashboard.accounts')"
                :value="stats.total_accounts"
                :progress="ratioPercent(stats.normal_accounts, stats.total_accounts)"
                size="md"
                :tone="stats.error_accounts > 0 ? 'err' : 'ok'"
              >
                <template #subline>
                  <span class="sp-tabular truncate">
                    <span class="text-emerald-600 dark:text-emerald-400">
                      {{ stats.normal_accounts }} {{ t('common.active') }}
                    </span>
                    <span v-if="stats.error_accounts > 0" class="ml-1 text-rose-500">
                      {{ stats.error_accounts }} {{ t('common.error') }}
                    </span>
                  </span>
                </template>
              </SpatialKpiCard>

              <!-- Users KPI -->
              <SpatialKpiCard
                :label="t('admin.dashboard.users')"
                :value="formatNumber(stats.total_users)"
                :delta="`+${stats.today_new_users}`"
                :progress="ratioPercent(stats.active_users, stats.total_users)"
                size="md"
                tone="info"
              >
                <template #subline>
                  <span class="sp-tabular truncate">
                    {{ stats.active_users }} {{ t('admin.dashboard.activeUsers') }}
                  </span>
                </template>
              </SpatialKpiCard>
            </div>
          </div>
        </section>

        <!-- ROW 2: Unified Floating Analytical Control Dock + Inline Quick Launch Capsules -->
        <SpatialBentoCard
          variant="glass"
          padding="none"
          :interactive="false"
          :spotlight="false"
          class="sp-dock-overflow relative z-20 px-4 py-3 sm:px-5"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <!-- Left: Time Range + Quick Segmented Range + Granularity + Refresh -->
            <div class="flex flex-wrap items-center gap-3">
              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ t('admin.dashboard.timeRange') }}
                </span>
                <DateRangePicker
                  v-model:start-date="startDate"
                  v-model:end-date="endDate"
                  @change="onDateRangeChange"
                />
              </div>

              <SpatialSegmentedControl
                :model-value="activeRangePreset"
                :options="quickRangeOptions"
                size="sm"
                :aria-label="st('dashboard.quickRangeAria')"
                @update:model-value="applyQuickRange"
              />

              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ t('admin.dashboard.granularity') }}
                </span>
                <SpatialSegmentedControl
                  :model-value="granularity"
                  :options="granularityOptions"
                  size="sm"
                  :aria-label="st('dashboard.granularityAria')"
                  @update:model-value="handleGranularityChange"
                />
              </div>

              <button
                type="button"
                @click="loadDashboardStats"
                :disabled="chartsLoading"
                class="btn btn-secondary sp-focus-ring text-xs"
              >
                <Icon name="refresh" size="xs" :class="{ 'animate-spin': chartsLoading && !liteMode }" />
                <span>{{ t('common.refresh') }}</span>
              </button>
            </div>

            <!-- Right: Compact Glass Quick Launch Pills -->
            <div class="flex flex-wrap items-center gap-2">
              <button
                v-if="canUseBatchImage"
                type="button"
                @click="router.push('/batch-image')"
                class="sp-focus-ring group inline-flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-black/8 transition-all hover:bg-white dark:bg-white/[0.07] dark:text-white dark:ring-white/15 dark:hover:bg-white/14"
                :class="!liteMode && 'hover:-translate-y-0.5'"
              >
                <Icon name="sparkles" size="xs" class="text-primary-500 dark:text-primary-300" />
                <span>{{ t('admin.dashboard.batchImage') }}</span>
                <Icon name="chevronRight" size="xs" class="opacity-50 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                @click="router.push('/admin/groups')"
                class="sp-focus-ring group inline-flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-black/8 transition-all hover:bg-white dark:bg-white/[0.07] dark:text-white dark:ring-white/15 dark:hover:bg-white/14"
                :class="!liteMode && 'hover:-translate-y-0.5'"
              >
                <Icon name="grid" size="xs" class="text-emerald-500 dark:text-emerald-300" />
                <span>{{ t('admin.dashboard.groupPricing') }}</span>
                <Icon name="chevronRight" size="xs" class="opacity-50 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </SpatialBentoCard>

        <!-- ROW 3: Asymmetric 5 + 7 Analytical Bento Workbench -->
        <section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <ModelDistributionChart
              :model-stats="modelStats"
              :enable-ranking-view="true"
              :ranking-items="rankingItems"
              :ranking-total-actual-cost="rankingTotalActualCost"
              :ranking-total-requests="rankingTotalRequests"
              :ranking-total-tokens="rankingTotalTokens"
              :loading="chartsLoading"
              :ranking-loading="rankingLoading"
              :ranking-error="rankingError"
              :start-date="startDate"
              :end-date="endDate"
              @ranking-click="goToUserUsage"
            />
          </div>
          <div class="lg:col-span-7">
            <TokenUsageTrend
              :key="`admin-trend-${colorMode}`"
              :trend-data="trendData"
              :loading="chartsLoading"
            />
          </div>
        </section>

        <!-- ROW 4: Scannable OCULI Proportional Breakdown Lists (6 + 6) -->
        <section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <!-- Model Share Horizontal Bars -->
          <SpatialBentoCard
            variant="glass"
            padding="md"
            :interactive="false"
            :spotlight="false"
            class="lg:col-span-6"
          >
            <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                  {{ st('dashboard.topModelsShare') }}
                </h3>
                <p class="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-dark-400">
                  {{ st('dashboard.modelMixHint') }}
                </p>
              </div>
              <SpatialSegmentedControl
                :model-value="modelBarMetric"
                :options="metricSegmentedOptions"
                size="sm"
                :aria-label="st('dashboard.distributionViewAria')"
                @update:model-value="handleModelBarMetricChange"
              />
            </div>

            <SpatialBarList
              :items="modelShareBars"
              scale-mode="sum"
              :max-items="6"
              :loading="chartsLoading"
              :empty-text="st('dashboard.noModelShare')"
            />
          </SpatialBentoCard>

          <!-- Top Spenders Horizontal Bars (click-through to /admin/usage) -->
          <SpatialBentoCard
            variant="glass"
            padding="md"
            :interactive="false"
            :spotlight="false"
            class="lg:col-span-6"
          >
            <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                  {{ st('dashboard.topUsersShare') }}
                </h3>
                <p class="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-dark-400">
                  {{ st('dashboard.userMixHint') }}
                </p>
              </div>
              <SpatialStatusPill
                v-if="rankingTotalActualCost > 0"
                tone="ok"
                size="xs"
                mono
                :dot="false"
              >
                ${{ formatCost(rankingTotalActualCost) }}
              </SpatialStatusPill>
            </div>

            <SpatialBarList
              :items="spenderShareBars"
              :max-value="rankingTotalActualCost > 0 ? rankingTotalActualCost : undefined"
              scale-mode="sum"
              tone="ok"
              :max-items="6"
              :interactive="true"
              :loading="rankingLoading"
              :empty-text="st('dashboard.noUserRanking')"
              @select="handleSpenderBarSelect"
            />
          </SpatialBentoCard>
        </section>

        <!-- ROW 5: Top-12 Usage Stream Workbench -->
        <SpatialBentoCard
          variant="elevated"
          padding="md"
          :interactive="false"
          :spotlight="false"
        >
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <span class="h-2 w-2 rounded-full bg-primary-500"></span>
              <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                {{ t('admin.dashboard.recentUsage') }} (Top 12)
              </h3>
            </div>

            <SpatialSegmentedControl
              :model-value="userTrendMetric"
              :options="metricSegmentedOptions"
              size="sm"
              :aria-label="st('dashboard.metricAria')"
              @update:model-value="handleUserTrendMetricChange"
            />
          </div>

          <div class="h-64">
            <div v-if="userTrendLoading" class="flex h-full items-center justify-center">
              <LoadingSpinner size="md" />
            </div>
            <Line
              v-else-if="userTrendChartData"
              :data="userTrendChartData"
              :options="lineOptions"
            />
            <div
              v-else
              class="flex h-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-black/10 text-center dark:border-white/12"
            >
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 dark:text-dark-400">
                {{ st('dashboard.noTelemetrySignal') }}
              </span>
              <span class="text-sm text-slate-500 dark:text-dark-300">
                {{ t('admin.dashboard.noDataAvailable') }}
              </span>
            </div>
          </div>
        </SpatialBentoCard>
      </template>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { adminAPI } from '@/api/admin'
import type {
  DashboardStats,
  TrendDataPoint,
  ModelStat,
  UserUsageTrendPoint,
  UserSpendingRankingItem
} from '@/types'
import AppLayout from '@/components/layout/AppLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import Icon from '@/components/icons/Icon.vue'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import ModelDistributionChart from '@/components/charts/ModelDistributionChart.vue'
import TokenUsageTrend from '@/components/charts/TokenUsageTrend.vue'
import { useBatchImageAccess } from '@/composables/useBatchImageAccess'
import OpticalPoolHealthCard from '../../../components/OpticalPoolHealthCard.vue'
import {
  SpatialBentoCard,
  SpatialSegmentedControl,
  SpatialStatusPill,
  type SpatialSegmentedOption,
  type SpatialSegmentedValue
} from '../../../components/primitives'
import SpatialKpiCard from '../../../components/dashboard/SpatialKpiCard.vue'
import SpatialBarList, { type SpatialBarListItem } from '../../../components/dashboard/SpatialBarList.vue'
import { useColorMode } from '../../../composables/useColorMode'
import { usePerformanceMode } from '../../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../../locales'

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
)

const { t } = useI18n()
const { st } = useSpatialI18n()
const { isDark, colorMode } = useColorMode()
const { liteMode } = usePerformanceMode()

const appStore = useAppStore()
const router = useRouter()
const { canUseBatchImage, refreshBatchImageAccess } = useBatchImageAccess()

const stats = ref<DashboardStats | null>(null)
const loading = ref(false)
const chartsLoading = ref(false)
const userTrendLoading = ref(false)
const rankingLoading = ref(false)
const rankingError = ref(false)

const trendData = ref<TrendDataPoint[]>([])
const modelStats = ref<ModelStat[]>([])
const userTrend = ref<UserUsageTrendPoint[]>([])
const userTrendMetric = ref<'tokens' | 'actual_cost'>('tokens')
const modelBarMetric = ref<'tokens' | 'actual_cost'>('tokens')
const rankingItems = ref<UserSpendingRankingItem[]>([])
const rankingTotalActualCost = ref(0)
const rankingTotalRequests = ref(0)
const rankingTotalTokens = ref(0)

let chartLoadSeq = 0
let usersTrendLoadSeq = 0
let rankingLoadSeq = 0
const rankingLimit = 12

const SERIES_PALETTE = [
  '#818cf8',
  '#c084fc',
  '#fb923c',
  '#38bdf8',
  '#34d399',
  '#f472b6',
  '#fbbf24',
  '#60a5fa',
  '#a78bfa',
  '#fb7185',
  '#2dd4bf',
  '#facc15'
]

const formatLocalDate = (date: Date): string => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const getLast24HoursRangeDates = (): { start: string; end: string } => {
  const end = new Date()
  const start = new Date(end.getTime() - 24 * 60 * 60 * 1000)
  return {
    start: formatLocalDate(start),
    end: formatLocalDate(end)
  }
}

const granularity = ref<'day' | 'hour'>('hour')
const defaultRange = getLast24HoursRangeDates()
const startDate = ref(defaultRange.start)
const endDate = ref(defaultRange.end)

const quickRangeOptions = computed<SpatialSegmentedOption[]>(() => [
  { value: '24h', label: st('dashboard.range24h') },
  { value: '7d', label: st('dashboard.range7d') },
  { value: '30d', label: st('dashboard.range30d') }
])

const granularityOptions = computed<SpatialSegmentedOption[]>(() => [
  { value: 'day', label: t('admin.dashboard.day') },
  { value: 'hour', label: t('admin.dashboard.hour') }
])

const metricSegmentedOptions = computed<SpatialSegmentedOption[]>(() => [
  { value: 'tokens', label: t('admin.dashboard.tokens') },
  { value: 'actual_cost', label: t('admin.dashboard.actualSpending') }
])

const activeRangePreset = computed<string>(() => {
  const today = formatLocalDate(new Date())
  if (endDate.value !== today) return ''
  const last24 = getLast24HoursRangeDates().start
  if (startDate.value === last24 || startDate.value === today) return '24h'
  const last7 = formatLocalDate(new Date(Date.now() - 6 * 86400000))
  if (startDate.value === last7) return '7d'
  const last30 = formatLocalDate(new Date(Date.now() - 29 * 86400000))
  if (startDate.value === last30) return '30d'
  return ''
})

// Reactive Chart.js colors backed by Stage-1 useColorMode()
const chartColors = computed(() => ({
  text: isDark.value ? '#e5e7eb' : '#334155',
  grid: isDark.value ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
  tooltipBg: isDark.value ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)',
  tooltipTitle: isDark.value ? '#f8fafc' : '#0f172a',
  tooltipBody: isDark.value ? '#cbd5e1' : '#334155',
  tooltipBorder: isDark.value ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.1)'
}))

const lineOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    intersect: false,
    mode: 'index' as const
  },
  plugins: {
    legend: {
      position: 'top' as const,
      labels: {
        color: chartColors.value.text,
        usePointStyle: true,
        pointStyle: 'circle',
        padding: 15,
        font: {
          size: 11
        }
      }
    },
    tooltip: {
      backgroundColor: chartColors.value.tooltipBg,
      titleColor: chartColors.value.tooltipTitle,
      bodyColor: chartColors.value.tooltipBody,
      borderColor: chartColors.value.tooltipBorder,
      borderWidth: 1,
      itemSort: (a: any, b: any) => {
        const aValue = typeof a?.raw === 'number' ? a.raw : Number(a?.parsed?.y ?? 0)
        const bValue = typeof b?.raw === 'number' ? b.raw : Number(b?.parsed?.y ?? 0)
        return bValue - aValue
      },
      callbacks: {
        label: (context: any) => {
          return `${context.dataset.label}: ${formatUserTrendValue(Number(context.raw))}`
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        color: chartColors.value.grid
      },
      ticks: {
        color: chartColors.value.text,
        font: {
          size: 10
        }
      }
    },
    y: {
      grid: {
        color: chartColors.value.grid
      },
      ticks: {
        color: chartColors.value.text,
        font: {
          size: 10
        },
        callback: (value: string | number) => formatUserTrendValue(Number(value))
      }
    }
  }
}))

const userTrendChartData = computed(() => {
  if (!userTrend.value?.length) return null

  const getDisplayName = (point: UserUsageTrendPoint): string => {
    const username = point.username?.trim()
    if (username) return username
    const email = point.email?.trim()
    if (email) return email
    return t('admin.redeem.userPrefix', { id: point.user_id })
  }

  const userGroups = new Map<number, { name: string; data: Map<string, number> }>()
  const allDates = new Set<string>()

  userTrend.value.forEach((point) => {
    allDates.add(point.date)
    const key = point.user_id
    if (!userGroups.has(key)) {
      userGroups.set(key, { name: getDisplayName(point), data: new Map() })
    }
    const val = userTrendMetric.value === 'actual_cost' ? point.actual_cost : point.tokens
    userGroups.get(key)!.data.set(point.date, val)
  })

  const sortedDates = Array.from(allDates).sort()
  const datasets = Array.from(userGroups.values()).map((group, idx) => {
    const color = SERIES_PALETTE[idx % SERIES_PALETTE.length]
    return {
      label: group.name,
      data: sortedDates.map((date) => group.data.get(date) ?? 0),
      borderColor: color,
      backgroundColor: color + '22',
      tension: 0.35,
      fill: false,
      pointRadius: 2.5,
      pointHoverRadius: 5,
      borderWidth: 2
    }
  })

  return {
    labels: sortedDates,
    datasets
  }
})

const modelShareBars = computed<SpatialBarListItem[]>(() => {
  if (!modelStats.value?.length) return []
  const byCost = modelBarMetric.value === 'actual_cost'
  return [...modelStats.value]
    .sort((a, b) =>
      byCost
        ? toFiniteNumber(b.actual_cost) - toFiniteNumber(a.actual_cost)
        : toFiniteNumber(b.total_tokens) - toFiniteNumber(a.total_tokens)
    )
    .map((m, idx) => {
      const value = byCost ? toFiniteNumber(m.actual_cost) : toFiniteNumber(m.total_tokens)
      return {
        id: m.model,
        label: m.model,
        value,
        valueText: byCost ? `$${formatCost(value)}` : formatTokens(value),
        meta: `${formatNumber(m.requests)} ${st('dashboard.requestsShort')}`,
        color: SERIES_PALETTE[idx % SERIES_PALETTE.length]
      }
    })
})

const spenderShareBars = computed<SpatialBarListItem[]>(() => {
  if (!rankingItems.value?.length) return []
  return rankingItems.value.map((item, idx) => {
    const name =
      item.username?.trim() ||
      item.email?.trim() ||
      t('admin.redeem.userPrefix', { id: item.user_id })
    return {
      id: item.user_id,
      rank: `#${idx + 1}`,
      label: name,
      value: toFiniteNumber(item.actual_cost),
      valueText: `$${formatCost(item.actual_cost)}`,
      meta: `${formatTokens(item.tokens)} · ${formatNumber(item.requests)} ${st('dashboard.requestsShort')}`,
      tone: 'ok' as const
    }
  })
})

const ratioPercent = (part: number | null | undefined, total: number | null | undefined): number => {
  const tVal = toFiniteNumber(total)
  if (tVal <= 0) return 0
  return Math.min(100, Math.max(4, Math.round((toFiniteNumber(part) / tVal) * 100)))
}

const formatUserTrendValue = (value: number): string => {
  if (userTrendMetric.value === 'actual_cost') {
    return `$${formatCost(value)}`
  }
  return formatTokens(value)
}

const formatTokens = (value: number | null | undefined): string => {
  const num = toFiniteNumber(value)
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

const toFiniteNumber = (value: unknown): number => {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : 0
}

const formatNumber = (value: number | null | undefined): string => {
  return toFiniteNumber(value).toLocaleString()
}

const formatCost = (value: number | null | undefined): string => {
  const safeValue = toFiniteNumber(value)
  if (safeValue >= 1000) return (safeValue / 1000).toFixed(2) + 'K'
  if (safeValue >= 1) return safeValue.toFixed(2)
  if (safeValue >= 0.01) return safeValue.toFixed(3)
  return safeValue.toFixed(4)
}

const formatDuration = (ms: number): string => {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`
  return `${Math.round(ms)}ms`
}

const goToUserUsage = (item: UserSpendingRankingItem) => {
  void router.push({
    path: '/admin/usage',
    query: {
      user_id: String(item.user_id),
      start_date: startDate.value,
      end_date: endDate.value
    }
  })
}

const handleSpenderBarSelect = (barItem: SpatialBarListItem) => {
  const target = rankingItems.value.find((item) => item.user_id === Number(barItem.id))
  if (target) {
    goToUserUsage(target)
  }
}

const applyQuickRange = (value: SpatialSegmentedValue) => {
  const now = new Date()
  const end = formatLocalDate(now)
  if (value === '24h') {
    const range = getLast24HoursRangeDates()
    startDate.value = range.start
    endDate.value = range.end
    granularity.value = 'hour'
  } else if (value === '7d') {
    startDate.value = formatLocalDate(new Date(now.getTime() - 6 * 86400000))
    endDate.value = end
    granularity.value = 'day'
  } else if (value === '30d') {
    startDate.value = formatLocalDate(new Date(now.getTime() - 29 * 86400000))
    endDate.value = end
    granularity.value = 'day'
  } else {
    return
  }
  void loadChartData()
}

const handleGranularityChange = (value: SpatialSegmentedValue) => {
  if (value !== 'day' && value !== 'hour') return
  if (granularity.value === value) return
  granularity.value = value
  void loadChartData()
}

const handleModelBarMetricChange = (value: SpatialSegmentedValue) => {
  if (value === 'tokens' || value === 'actual_cost') {
    modelBarMetric.value = value
  }
}

const handleUserTrendMetricChange = (value: SpatialSegmentedValue) => {
  if (value === 'tokens' || value === 'actual_cost') {
    setUserTrendMetric(value)
  }
}

const onDateRangeChange = (range: { startDate: string; endDate: string; preset: string | null }) => {
  const start = new Date(range.startDate)
  const end = new Date(range.endDate)
  const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  granularity.value = daysDiff <= 1 ? 'hour' : 'day'
  void loadChartData()
}

const loadDashboardSnapshot = async (includeStats: boolean) => {
  const currentSeq = ++chartLoadSeq
  if (includeStats && !stats.value) loading.value = true
  chartsLoading.value = true
  try {
    const response = await adminAPI.dashboard.getSnapshotV2({
      start_date: startDate.value,
      end_date: endDate.value,
      granularity: granularity.value,
      include_stats: includeStats,
      include_trend: true,
      include_model_stats: true,
      include_group_stats: false,
      include_users_trend: false
    })
    if (currentSeq !== chartLoadSeq) return
    if (includeStats && response.stats) stats.value = response.stats
    trendData.value = response.trend || []
    modelStats.value = response.models || []
  } catch (error) {
    if (currentSeq !== chartLoadSeq) return
    appStore.showError(t('admin.dashboard.failedToLoad'))
    console.error('Error loading dashboard snapshot:', error)
  } finally {
    if (currentSeq === chartLoadSeq) {
      loading.value = false
      chartsLoading.value = false
    }
  }
}

const setUserTrendMetric = (metric: 'tokens' | 'actual_cost') => {
  if (userTrendMetric.value === metric) return
  userTrendMetric.value = metric
  userTrend.value = []
  void loadUsersTrend()
}

const loadUsersTrend = async () => {
  const currentSeq = ++usersTrendLoadSeq
  userTrendLoading.value = true
  try {
    const response = await adminAPI.dashboard.getUserUsageTrend({
      start_date: startDate.value,
      end_date: endDate.value,
      granularity: granularity.value,
      limit: 12,
      metric: userTrendMetric.value
    })
    if (currentSeq !== usersTrendLoadSeq) return
    userTrend.value = response.trend || []
  } catch (error) {
    if (currentSeq !== usersTrendLoadSeq) return
    console.error('Error loading users trend:', error)
    userTrend.value = []
  } finally {
    if (currentSeq === usersTrendLoadSeq) userTrendLoading.value = false
  }
}

const loadUserSpendingRanking = async () => {
  const currentSeq = ++rankingLoadSeq
  rankingLoading.value = true
  rankingError.value = false
  try {
    const response = await adminAPI.dashboard.getUserSpendingRanking({
      start_date: startDate.value,
      end_date: endDate.value,
      limit: rankingLimit
    })
    if (currentSeq !== rankingLoadSeq) return
    rankingItems.value = response.ranking || []
    rankingTotalActualCost.value = response.total_actual_cost || 0
    rankingTotalRequests.value = response.total_requests || 0
    rankingTotalTokens.value = response.total_tokens || 0
  } catch (error) {
    if (currentSeq !== rankingLoadSeq) return
    console.error('Error loading user spending ranking:', error)
    rankingItems.value = []
    rankingTotalActualCost.value = 0
    rankingTotalRequests.value = 0
    rankingTotalTokens.value = 0
    rankingError.value = true
  } finally {
    if (currentSeq === rankingLoadSeq) rankingLoading.value = false
  }
}

const loadDashboardStats = async () => {
  await Promise.all([loadDashboardSnapshot(true), loadUsersTrend(), loadUserSpendingRanking()])
}

const loadChartData = async () => {
  await Promise.all([loadDashboardSnapshot(false), loadUsersTrend(), loadUserSpendingRanking()])
}

onMounted(() => {
  void refreshBatchImageAccess()
  void loadDashboardStats()
})
</script>

<style scoped>
.sp-dock-overflow {
  overflow: visible !important;
}
</style>
