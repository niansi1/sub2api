<template>
  <div class="space-y-5">
    <!-- Floating Analytical Control Ribbon -->
    <SpatialBentoCard
      variant="glass"
      padding="none"
      :interactive="false"
      :spotlight="false"
      class="sp-dock-overflow relative z-20 px-4 py-3 sm:px-5"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2">
            <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
              {{ t('dashboard.timeRange') }}
            </span>
            <DateRangePicker
              :start-date="startDate"
              :end-date="endDate"
              @update:startDate="emit('update:startDate', $event)"
              @update:endDate="emit('update:endDate', $event)"
              @change="emit('dateRangeChange', $event)"
            />
          </div>

          <SpatialSegmentedControl
            :model-value="activeQuickRange"
            :options="quickRangeOptions"
            size="sm"
            :aria-label="st('dashboard.quickRangeAria')"
            @update:model-value="applyQuickRange"
          />

          <button
            type="button"
            @click="emit('refresh')"
            :disabled="loading"
            class="btn btn-secondary sp-focus-ring text-xs"
          >
            <Icon name="refresh" size="xs" :class="{ 'animate-spin': loading && !liteMode }" />
            <span>{{ t('common.refresh') }}</span>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
            {{ t('dashboard.granularity') }}
          </span>
          <SpatialSegmentedControl
            :model-value="granularity"
            :options="granularityOptions"
            size="sm"
            :aria-label="st('dashboard.granularityAria')"
            @update:model-value="handleGranularityChange"
          />
        </div>
      </div>
    </SpatialBentoCard>

    <!-- Asymmetric 5 + 7 Charts Grid -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <SpatialBentoCard
        variant="elevated"
        padding="md"
        :interactive="false"
        :spotlight="false"
        class="relative lg:col-span-5"
      >
        <div
          v-if="loading"
          class="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit]"
          :class="
            liteMode
              ? 'bg-white/85 dark:bg-dark-900/85'
              : 'bg-white/50 backdrop-blur-sm dark:bg-dark-900/50'
          "
        >
          <LoadingSpinner size="md" />
        </div>

        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="h-2 w-2 rounded-full bg-primary-500"></span>
            <h3 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              {{ t('dashboard.modelDistribution') }}
            </h3>
          </div>

          <SpatialSegmentedControl
            :model-value="distributionView"
            :options="distributionViewOptions"
            size="sm"
            :aria-label="st('dashboard.distributionViewAria')"
            @update:model-value="handleDistributionViewChange"
          />
        </div>

        <!-- View 1: Chart.js Doughnut + Tabular Breakdown Table -->
        <div
          v-if="distributionView === 'chart'"
          class="flex flex-col items-center gap-4 sm:flex-row sm:gap-5"
        >
          <div class="h-44 w-44 shrink-0">
            <Doughnut v-if="modelData" :data="modelData" :options="doughnutOptions" />
            <div
              v-else
              class="flex h-full items-center justify-center font-mono text-xs text-slate-400 dark:text-dark-400"
            >
              {{ t('dashboard.noDataAvailable') }}
            </div>
          </div>
          <div class="max-h-48 w-full min-w-0 flex-1 overflow-auto">
            <table class="w-full text-xs">
              <thead>
                <tr class="font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-dark-400">
                  <th class="pb-2 text-left">{{ t('dashboard.model') }}</th>
                  <th class="pb-2 text-right">{{ t('dashboard.requests') }}</th>
                  <th class="pb-2 text-right">{{ t('dashboard.tokens') }}</th>
                  <th class="pb-2 text-right">{{ t('dashboard.actual') }}</th>
                  <th class="pb-2 text-right">{{ t('dashboard.standard') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="model in models"
                  :key="model.model"
                  class="border-t border-black/[0.05] dark:border-white/[0.06]"
                >
                  <td
                    class="max-w-[104px] truncate py-1.5 font-medium text-slate-900 dark:text-white"
                    :title="model.model"
                  >
                    {{ model.model }}
                  </td>
                  <td class="sp-tabular py-1.5 text-right font-mono text-slate-600 dark:text-dark-300">
                    {{ formatNumber(model.requests) }}
                  </td>
                  <td class="sp-tabular py-1.5 text-right font-mono text-slate-600 dark:text-dark-300">
                    {{ formatTokens(model.total_tokens) }}
                  </td>
                  <td class="sp-tabular py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">
                    ${{ formatCost(model.actual_cost) }}
                  </td>
                  <td class="sp-tabular py-1.5 text-right font-mono text-slate-400 dark:text-dark-400">
                    ${{ formatCost(model.cost) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- View 2: OCULI Proportional Horizontal Bar Breakdown -->
        <SpatialBarList
          v-else
          :items="modelBarItems"
          scale-mode="sum"
          :loading="loading"
          :empty-text="st('dashboard.noModelShare')"
          compact
        />
      </SpatialBentoCard>

      <div class="lg:col-span-7">
        <TokenUsageTrend :key="`user-trend-${colorMode}`" :trend-data="trend" :loading="loading" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import { Doughnut } from 'vue-chartjs'
import TokenUsageTrend from '@/components/charts/TokenUsageTrend.vue'
import type { TrendDataPoint, ModelStat } from '@/types'
import {
  formatCostFixed as formatCost,
  formatDateLocalInput,
  formatNumberLocaleString as formatNumber,
  formatTokensK as formatTokens
} from '@/utils/format'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import {
  SpatialBentoCard,
  SpatialSegmentedControl,
  type SpatialSegmentedOption,
  type SpatialSegmentedValue
} from '../../../../components/primitives'
import SpatialBarList, { type SpatialBarListItem } from '../../../../components/dashboard/SpatialBarList.vue'
import { useColorMode } from '../../../../composables/useColorMode'
import { usePerformanceMode } from '../../../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../../../locales'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const props = defineProps<{
  loading: boolean
  startDate: string
  endDate: string
  granularity: string
  trend: TrendDataPoint[]
  models: ModelStat[]
}>()

const emit = defineEmits<{
  (e: 'update:startDate', value: string): void
  (e: 'update:endDate', value: string): void
  (e: 'update:granularity', value: string): void
  (e: 'dateRangeChange', range: { startDate: string; endDate: string; preset: string | null }): void
  (e: 'granularityChange'): void
  (e: 'refresh'): void
}>()

const { t } = useI18n()
const { st } = useSpatialI18n()
const { isDark, colorMode } = useColorMode()
const { liteMode } = usePerformanceMode()

const distributionView = ref<'chart' | 'bars'>('chart')

const MODEL_COLORS = [
  '#818cf8',
  '#c084fc',
  '#fb923c',
  '#38bdf8',
  '#34d399',
  '#f472b6',
  '#fbbf24',
  '#60a5fa'
]

const quickRangeOptions = computed<SpatialSegmentedOption[]>(() => [
  { value: '24h', label: st('dashboard.range24h') },
  { value: '7d', label: st('dashboard.range7d') },
  { value: '30d', label: st('dashboard.range30d') }
])

const granularityOptions = computed<SpatialSegmentedOption[]>(() => [
  { value: 'day', label: t('dashboard.day') },
  { value: 'hour', label: t('dashboard.hour') }
])

const distributionViewOptions = computed<SpatialSegmentedOption[]>(() => [
  { value: 'chart', label: st('dashboard.viewChart') },
  { value: 'bars', label: st('dashboard.viewBars') }
])

const activeQuickRange = computed<string>(() => {
  const today = formatDateLocalInput(new Date())
  if (props.endDate !== today) return ''
  const start24h = formatDateLocalInput(new Date(Date.now() - 24 * 60 * 60 * 1000))
  if (props.startDate === start24h || props.startDate === today) return '24h'
  const start7d = formatDateLocalInput(new Date(Date.now() - 6 * 86400000))
  if (props.startDate === start7d) return '7d'
  const start30d = formatDateLocalInput(new Date(Date.now() - 29 * 86400000))
  if (props.startDate === start30d) return '30d'
  return ''
})

function applyQuickRange(value: SpatialSegmentedValue): void {
  const now = new Date()
  const end = formatDateLocalInput(now)
  let start = end
  let preset: string | null = null
  let nextGranularity: 'day' | 'hour' = 'day'

  if (value === '24h') {
    start = formatDateLocalInput(new Date(now.getTime() - 24 * 60 * 60 * 1000))
    preset = 'last24Hours'
    nextGranularity = 'hour'
  } else if (value === '7d') {
    start = formatDateLocalInput(new Date(now.getTime() - 6 * 86400000))
    preset = '7days'
    nextGranularity = 'day'
  } else if (value === '30d') {
    start = formatDateLocalInput(new Date(now.getTime() - 29 * 86400000))
    preset = '30days'
    nextGranularity = 'day'
  } else {
    return
  }

  emit('update:startDate', start)
  emit('update:endDate', end)
  if (props.granularity !== nextGranularity) {
    emit('update:granularity', nextGranularity)
  }
  emit('dateRangeChange', { startDate: start, endDate: end, preset })
}

function handleGranularityChange(value: SpatialSegmentedValue): void {
  if (value !== 'day' && value !== 'hour') return
  emit('update:granularity', value)
  emit('granularityChange')
}

function handleDistributionViewChange(value: SpatialSegmentedValue): void {
  if (value === 'chart' || value === 'bars') {
    distributionView.value = value
  }
}

const sortedModels = computed(() =>
  [...(props.models ?? [])].sort((a, b) => (b.total_tokens || 0) - (a.total_tokens || 0))
)

const modelData = computed(() =>
  !sortedModels.value.length
    ? null
    : {
        labels: sortedModels.value.map((m: ModelStat) => m.model),
        datasets: [
          {
            data: sortedModels.value.map((m: ModelStat) => m.total_tokens),
            backgroundColor: sortedModels.value.map(
              (_, idx) => MODEL_COLORS[idx % MODEL_COLORS.length]
            ),
            borderWidth: 0
          }
        ]
      }
)

const modelBarItems = computed<SpatialBarListItem[]>(() =>
  sortedModels.value.map((m, idx) => ({
    id: m.model,
    label: m.model,
    value: m.total_tokens || 0,
    valueText: formatTokens(m.total_tokens || 0),
    meta: `$${formatCost(m.actual_cost)} · ${formatNumber(m.requests)} ${st('dashboard.requestsShort')}`,
    color: MODEL_COLORS[idx % MODEL_COLORS.length]
  }))
)

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '66%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: isDark.value ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)',
      titleColor: isDark.value ? '#f8fafc' : '#0f172a',
      bodyColor: isDark.value ? '#cbd5e1' : '#334155',
      borderColor: isDark.value ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.1)',
      borderWidth: 1,
      callbacks: {
        label: (context: any) => `${context.label}: ${formatTokens(context.parsed)} tokens`
      }
    }
  }
}))
</script>

<style scoped>
.sp-dock-overflow {
  overflow: visible !important;
}
</style>
