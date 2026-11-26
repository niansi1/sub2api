<template>
  <div class="space-y-5">
    <!-- Floating Analytical Control Ribbon -->
    <LiquidGlassSurface variant="card" :interactive="false" class="overflow-visible px-4 py-3 sm:px-5">
      <div class="flex flex-wrap items-center gap-3.5">
        <div class="flex items-center gap-2">
          <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
            {{ t('dashboard.timeRange') }}
          </span>
          <DateRangePicker
            :start-date="startDate"
            :end-date="endDate"
            @update:startDate="$emit('update:startDate', $event)"
            @update:endDate="$emit('update:endDate', $event)"
            @change="$emit('dateRangeChange', $event)"
          />
        </div>
        <button @click="$emit('refresh')" :disabled="loading" class="btn btn-secondary text-xs">
          {{ t('common.refresh') }}
        </button>
        <div class="ml-auto flex items-center gap-2">
          <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-300">
            {{ t('dashboard.granularity') }}
          </span>
          <div class="w-28">
            <Select
              :model-value="granularity"
              :options="[
                { value: 'day', label: t('dashboard.day') },
                { value: 'hour', label: t('dashboard.hour') }
              ]"
              @update:model-value="$emit('update:granularity', $event)"
              @change="$emit('granularityChange')"
            />
          </div>
        </div>
      </div>
    </LiquidGlassSurface>

    <!-- Asymmetric 5 + 7 Charts Grid -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div class="card relative overflow-hidden p-5 lg:col-span-5">
        <div
          v-if="loading"
          class="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-sm dark:bg-dark-900/50"
        >
          <LoadingSpinner size="md" />
        </div>
        <h3 class="mb-4 text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          {{ t('dashboard.modelDistribution') }}
        </h3>
        <div class="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
          <div class="h-44 w-44 shrink-0">
            <Doughnut v-if="modelData" :data="modelData" :options="doughnutOptions" />
            <div v-else class="flex h-full items-center justify-center font-mono text-xs text-slate-400 dark:text-dark-400">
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
                <tr v-for="model in models" :key="model.model" class="border-t border-black/[0.05] dark:border-white/[0.06]">
                  <td class="max-w-[100px] truncate py-1.5 font-medium text-slate-900 dark:text-white" :title="model.model">{{ model.model }}</td>
                  <td class="py-1.5 text-right font-mono tabular-nums text-slate-600 dark:text-dark-300">{{ formatNumber(model.requests) }}</td>
                  <td class="py-1.5 text-right font-mono tabular-nums text-slate-600 dark:text-dark-300">{{ formatTokens(model.total_tokens) }}</td>
                  <td class="py-1.5 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">${{ formatCost(model.actual_cost) }}</td>
                  <td class="py-1.5 text-right font-mono tabular-nums text-slate-400 dark:text-dark-400">${{ formatCost(model.cost) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7">
        <TokenUsageTrend :trend-data="trend" :loading="loading" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import LiquidGlassSurface from '../../../../components/LiquidGlassSurface.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import Select from '@/components/common/Select.vue'
import { Doughnut } from 'vue-chartjs'
import TokenUsageTrend from '@/components/charts/TokenUsageTrend.vue'
import type { TrendDataPoint, ModelStat } from '@/types'
import { formatCostFixed as formatCost, formatNumberLocaleString as formatNumber, formatTokensK as formatTokens } from '@/utils/format'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js'
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler)

const props = defineProps<{
  loading: boolean
  startDate: string
  endDate: string
  granularity: string
  trend: TrendDataPoint[]
  models: ModelStat[]
}>()
defineEmits(['update:startDate', 'update:endDate', 'update:granularity', 'dateRangeChange', 'granularityChange', 'refresh'])
const { t } = useI18n()

const modelData = computed(() =>
  !props.models?.length
    ? null
    : {
        labels: props.models.map((m: ModelStat) => m.model),
        datasets: [
          {
            data: props.models.map((m: ModelStat) => m.total_tokens),
            backgroundColor: ['#818cf8', '#c084fc', '#fb923c', '#38bdf8', '#34d399', '#f472b6', '#fbbf24', '#60a5fa']
          }
        ]
      }
)

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '66%',
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context: any) => `${context.label}: ${formatTokens(context.parsed)} tokens`
      }
    }
  }
}
</script>
