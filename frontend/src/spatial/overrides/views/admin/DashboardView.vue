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
          <LiquidGlassSurface
            variant="sheet"
            :interactive="false"
            class="flex flex-col justify-between p-6 sm:p-7 lg:col-span-7"
          >
            <!-- Top Status Strip -->
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="relative flex h-2.5 w-2.5">
                  <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-75"></span>
                  <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary-500"></span>
                </span>
                <span class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-700 dark:text-primary-200">
                  {{ st('cockpit.telemetryStream') }}
                </span>
              </div>

              <div class="flex items-center gap-2">
                <span class="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-300">
                  {{ stats.active_users }} {{ t('admin.dashboard.activeUsers') }}
                </span>
                <button
                  type="button"
                  @click="loadDashboardStats"
                  :disabled="chartsLoading"
                  class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/70 text-slate-600 ring-1 ring-black/8 transition-all hover:bg-white hover:text-slate-900 dark:bg-white/[0.07] dark:text-dark-200 dark:ring-white/15 dark:hover:bg-white/15 dark:hover:text-white"
                  :title="t('common.refresh')"
                >
                  <Icon name="refresh" size="xs" :class="{ 'animate-spin': chartsLoading }" />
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
                <p class="lg-hero-title mt-2 font-mono text-4xl font-bold tabular-nums tracking-[-0.04em] sm:text-[2.75rem] sm:leading-none">
                  {{ formatTokens(stats.total_tokens) }}
                </p>
                <div class="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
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
                  <p class="font-mono text-3xl font-bold tabular-nums tracking-[-0.03em] text-slate-900 dark:text-white sm:text-4xl">
                    {{ formatTokens(stats.today_tokens) }}
                  </p>
                  <span class="rounded-full bg-primary-500/12 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-primary-700 dark:bg-primary-400/20 dark:text-primary-200">
                    {{ stats.today_requests }} req
                  </span>
                </div>
                <div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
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
                <p class="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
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
                <p class="mt-1 font-mono text-xl font-bold tabular-nums text-primary-600 dark:text-primary-300">
                  {{ formatTokens(stats.tpm) }}
                </p>
                <p class="mt-0.5 text-[10px] text-slate-500 dark:text-dark-400">
                  tokens/min
                </p>
              </div>

              <div class="rounded-xl px-3 py-2">
                <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">
                  {{ t('admin.dashboard.avgResponse') }}
                </p>
                <p class="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {{ formatDuration(stats.average_duration_ms) }}
                </p>
                <p class="mt-0.5 text-[10px] text-slate-500 dark:text-dark-400">
                  mean latency
                </p>
              </div>

              <div class="rounded-xl px-3 py-2">
                <p class="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-dark-400">
                  {{ t('admin.dashboard.activeUsers') }}
                </p>
                <p class="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {{ stats.active_users }}
                </p>
                <p class="mt-0.5 text-[10px] text-slate-500 dark:text-dark-400">
                  / {{ formatNumber(stats.total_users) }} {{ t('common.total') }}
                </p>
              </div>
            </div>
          </LiquidGlassSurface>

          <!-- Right 5 Cols: Interactive 3D LiDAR Semantic Viewport + 3-Cell Fleet Rack -->
          <div class="flex flex-col gap-4 lg:col-span-5">
            <!-- Embedded Interactive 3D LiDAR Point Cloud Classification Stage -->
            <LidarViewportCard class="min-h-[215px] flex-1" />

            <!-- 3-Cell Sculpted Fleet Inventory Strip (Zero Pastel Boxes!) -->
            <div class="grid grid-cols-3 gap-3">
              <!-- API Keys Cell -->
              <LiquidGlassSurface variant="card" :interactive="true" class="p-4">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                    {{ t('admin.dashboard.apiKeys') }}
                  </span>
                  <span class="h-1.5 w-1.5 rounded-full bg-primary-400"></span>
                </div>
                <p class="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {{ stats.total_api_keys }}
                </p>
                <div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-500 transition-all duration-500"
                    :style="{ width: ratioPercent(stats.active_api_keys, stats.total_api_keys) + '%' }"
                  ></div>
                </div>
                <p class="mt-1.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                  {{ stats.active_api_keys }} {{ t('common.active') }}
                </p>
              </LiquidGlassSurface>

              <!-- Service Accounts Cell -->
              <LiquidGlassSurface variant="card" :interactive="true" class="p-4">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                    {{ t('admin.dashboard.accounts') }}
                  </span>
                  <span
                    class="h-1.5 w-1.5 rounded-full"
                    :class="stats.error_accounts > 0 ? 'bg-rose-400' : 'bg-emerald-400'"
                  ></span>
                </div>
                <p class="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {{ stats.total_accounts }}
                </p>
                <div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-primary-400 transition-all duration-500"
                    :style="{ width: ratioPercent(stats.normal_accounts, stats.total_accounts) + '%' }"
                  ></div>
                </div>
                <p class="mt-1.5 truncate font-mono text-[10px]">
                  <span class="text-emerald-600 dark:text-emerald-400">{{ stats.normal_accounts }} {{ t('common.active') }}</span>
                  <span v-if="stats.error_accounts > 0" class="ml-1 text-rose-500">{{ stats.error_accounts }} {{ t('common.error') }}</span>
                </p>
              </LiquidGlassSurface>

              <!-- Users Cell -->
              <LiquidGlassSurface variant="card" :interactive="true" class="p-4">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                    {{ t('admin.dashboard.users') }}
                  </span>
                  <span class="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-600 dark:text-emerald-300">
                    +{{ stats.today_new_users }}
                  </span>
                </div>
                <p class="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {{ formatNumber(stats.total_users) }}
                </p>
                <div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary-400 transition-all duration-500"
                    :style="{ width: ratioPercent(stats.active_users, stats.total_users) + '%' }"
                  ></div>
                </div>
                <p class="mt-1.5 truncate font-mono text-[10px] text-slate-500 dark:text-dark-300">
                  {{ stats.active_users }} {{ t('admin.dashboard.activeUsers') }}
                </p>
              </LiquidGlassSurface>
            </div>
          </div>
        </section>

        <!-- ROW 2: Unified Floating Analytical Control Dock + Inline Quick Launch Capsules -->
        <LiquidGlassSurface variant="card" :interactive="false" class="overflow-visible px-4 py-3 sm:px-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <!-- Left: Time Range + Granularity + Refresh -->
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

              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ t('admin.dashboard.granularity') }}
                </span>
                <div class="w-28">
                  <Select
                    v-model="granularity"
                    :options="granularityOptions"
                    @change="loadChartData"
                  />
                </div>
              </div>

              <button
                @click="loadDashboardStats"
                :disabled="chartsLoading"
                class="btn btn-secondary text-xs"
              >
                <Icon name="refresh" size="xs" :class="{ 'animate-spin': chartsLoading }" />
                <span>{{ t('common.refresh') }}</span>
              </button>
            </div>

            <!-- Right: Compact Glass Quick Launch Pills -->
            <div class="flex flex-wrap items-center gap-2">
              <button
                v-if="canUseBatchImage"
                type="button"
                @click="router.push('/batch-image')"
                class="group inline-flex items-center gap-2 rounded-full bg-white/65 px-3.5 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-black/8 transition-all hover:-translate-y-0.5 hover:bg-white dark:bg-white/[0.07] dark:text-white dark:ring-white/15 dark:hover:bg-white/14"
              >
                <Icon name="sparkles" size="xs" class="text-primary-500 dark:text-primary-300" />
                <span>{{ t('admin.dashboard.batchImage') }}</span>
                <Icon name="chevronRight" size="xs" class="opacity-50 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                @click="router.push('/admin/groups')"
                class="group inline-flex items-center gap-2 rounded-full bg-white/65 px-3.5 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-black/8 transition-all hover:-translate-y-0.5 hover:bg-white dark:bg-white/[0.07] dark:text-white dark:ring-white/15 dark:hover:bg-white/14"
              >
                <Icon name="grid" size="xs" class="text-emerald-500 dark:text-emerald-300" />
                <span>{{ t('admin.dashboard.groupPricing') }}</span>
                <Icon name="chevronRight" size="xs" class="opacity-50 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </LiquidGlassSurface>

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
            <TokenUsageTrend :trend-data="trendData" :loading="chartsLoading" />
          </div>
        </section>

        <!-- ROW 4: Top-12 Usage Stream Workbench -->
        <LiquidGlassSurface variant="sheet" :interactive="false" class="p-5 sm:p-6">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <span class="h-2 w-2 rounded-full bg-primary-400 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
              <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                {{ t('admin.dashboard.recentUsage') }} (Top 12)
              </h3>
            </div>

            <div
              class="inline-flex rounded-full bg-black/[0.05] p-0.5 ring-1 ring-black/[0.06] dark:bg-white/[0.06] dark:ring-white/12"
              role="group"
              :aria-label="t('admin.dashboard.recentUsage')"
            >
              <button
                v-for="metric in (['tokens', 'actual_cost'] as const)"
                :key="metric"
                type="button"
                class="rounded-full px-3 py-1 text-xs font-medium transition-all"
                :class="
                  userTrendMetric === metric
                    ? 'bg-primary-600 text-white shadow-sm dark:bg-primary-500/80 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-dark-300 dark:hover:text-white'
                "
                :aria-pressed="userTrendMetric === metric"
                @click="setUserTrendMetric(metric)"
              >
                {{ t(metric === 'tokens' ? 'admin.dashboard.tokens' : 'admin.dashboard.actualSpending') }}
              </button>
            </div>
          </div>

          <div class="h-64">
            <div v-if="userTrendLoading" class="flex h-full items-center justify-center">
              <LoadingSpinner size="md" />
            </div>
            <Line v-else-if="userTrendChartData" :data="userTrendChartData" :options="lineOptions" />
            <div
              v-else
              class="flex h-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-black/10 text-center dark:border-white/12"
            >
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 dark:text-dark-400">
                NO TELEMETRY SIGNAL
              </span>
              <span class="text-sm text-slate-500 dark:text-dark-300">
                {{ t('admin.dashboard.noDataAvailable') }}
              </span>
            </div>
          </div>
        </LiquidGlassSurface>
      </template>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const { t } = useI18n()
const { st } = useSpatialI18n()
import { adminAPI } from '@/api/admin'
import type {
  DashboardStats,
  TrendDataPoint,
  ModelStat,
  UserUsageTrendPoint,
  UserSpendingRankingItem
} from '@/types'
import AppLayout from '@/components/layout/AppLayout.vue'
import LiquidGlassSurface from '../../../components/LiquidGlassSurface.vue'
import LidarViewportCard from '../../../components/LidarViewportCard.vue'
import { useSpatialI18n } from '../../../locales'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import Icon from '@/components/icons/Icon.vue'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import Select from '@/components/common/Select.vue'
import ModelDistributionChart from '@/components/charts/ModelDistributionChart.vue'
import TokenUsageTrend from '@/components/charts/TokenUsageTrend.vue'
import { useBatchImageAccess } from '@/composables/useBatchImageAccess'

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
const rankingItems = ref<UserSpendingRankingItem[]>([])
const rankingTotalActualCost = ref(0)
const rankingTotalRequests = ref(0)
const rankingTotalTokens = ref(0)
let chartLoadSeq = 0
let usersTrendLoadSeq = 0
let rankingLoadSeq = 0
const rankingLimit = 12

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

const granularityOptions = computed(() => [
  { value: 'day', label: t('admin.dashboard.day') },
  { value: 'hour', label: t('admin.dashboard.hour') }
])

const isDarkMode = computed(() => {
  return document.documentElement.classList.contains('dark')
})

const chartColors = computed(() => ({
  text: isDarkMode.value ? '#e5e7eb' : '#374151',
  grid: isDarkMode.value ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'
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
  const palette = [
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

  const datasets = Array.from(userGroups.values()).map((group, idx) => {
    const color = palette[idx % palette.length]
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

const onDateRangeChange = (range: { startDate: string; endDate: string; preset: string | null }) => {
  const start = new Date(range.startDate)
  const end = new Date(range.endDate)
  const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  granularity.value = daysDiff <= 1 ? 'hour' : 'day'
  loadChartData()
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
  loadUsersTrend()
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
  loadDashboardStats()
})
</script>
