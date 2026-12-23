<template>
  <SpatialBentoCard
    variant="elevated"
    padding="none"
    :interactive="false"
    :spotlight="false"
    class="h-full"
  >
    <div class="flex items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.08]">
      <div class="flex items-center gap-2.5">
        <span class="h-2 w-2 rounded-full bg-primary-500"></span>
        <h2 class="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          {{ t('dashboard.recentUsage') }}
        </h2>
      </div>
      <SpatialStatusPill tone="info" size="xs" mono :dot="false">
        {{ t('dashboard.last7Days') }}
      </SpatialStatusPill>
    </div>

    <div class="p-5">
      <div v-if="loading" class="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
      <div v-else-if="data.length === 0" class="py-8">
        <EmptyState :title="t('dashboard.noUsageRecords')" :description="t('dashboard.startUsingApi')" />
      </div>
      <div v-else class="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
        <div
          v-for="log in data"
          :key="log.id"
          class="flex items-center justify-between gap-4 rounded-xl py-3.5 transition-colors first:pt-1 hover:bg-black/[0.025] dark:hover:bg-white/[0.03] sm:px-2.5"
        >
          <div class="flex min-w-0 items-center gap-3.5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-500/12 text-primary-600 ring-1 ring-primary-500/20 dark:bg-primary-400/15 dark:text-primary-300 dark:ring-primary-400/25">
              <Icon name="beaker" size="sm" />
            </span>
            <div class="min-w-0">
              <p class="truncate font-mono text-xs font-semibold text-slate-900 dark:text-white">
                {{ log.model }}
              </p>
              <p class="sp-tabular mt-0.5 font-mono text-[11px] text-slate-500 dark:text-dark-400">
                {{ formatDateTime(log.created_at) }}
              </p>
            </div>
          </div>

          <div class="sp-tabular shrink-0 text-right font-mono">
            <p class="text-xs font-semibold">
              <span class="text-emerald-600 dark:text-emerald-400" :title="t('dashboard.actual')">
                ${{ formatCost(log.actual_cost) }}
              </span>
              <span class="font-normal text-slate-400 dark:text-dark-400" :title="t('dashboard.standard')">
                / ${{ formatCost(log.total_cost) }}
              </span>
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500 dark:text-dark-400">
              {{ (log.input_tokens + log.output_tokens).toLocaleString() }} {{ st('dashboard.tokensShort') }}
            </p>
          </div>
        </div>

        <router-link
          to="/usage"
          class="sp-focus-ring mt-3 flex items-center justify-center gap-2 rounded-xl pt-3 font-mono text-xs font-semibold uppercase tracking-wider text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-300 dark:hover:text-primary-200"
        >
          <span>{{ t('dashboard.viewAllUsage') }}</span>
          <Icon name="arrowRight" size="xs" />
        </router-link>
      </div>
    </div>
  </SpatialBentoCard>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Icon from '@/components/icons/Icon.vue'
import { formatDateTime } from '@/utils/format'
import type { UsageLog } from '@/types'
import { SpatialBentoCard, SpatialStatusPill } from '../../../../components/primitives'
import { useSpatialI18n } from '../../../../locales'

defineProps<{
  data: UsageLog[]
  loading: boolean
}>()

const { t } = useI18n()
const { st } = useSpatialI18n()

const formatCost = (c: number) => c.toFixed(4)
</script>
