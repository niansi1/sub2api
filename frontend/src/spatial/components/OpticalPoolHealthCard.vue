<template>
  <LiquidGlassSurface variant="card" :interactive="true" class="flex flex-col justify-between p-5">
    <!-- Top Status Header -->
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span
            class="h-2 w-2 rounded-full"
            :class="
              safeTotal === 0
                ? 'bg-slate-400/70'
                : healthPercent >= 90
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                  : healthPercent >= 65
                    ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                    : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]'
            "
          ></span>
          <span class="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-dark-300">
            {{ st('prism.poolTitle') }}
          </span>
        </div>
        <div class="mt-2 flex items-baseline gap-2.5">
          <span
            data-testid="pool-health-percent"
            class="font-mono text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white"
          >
            {{ healthPercent }}%
          </span>
          <span class="font-mono text-xs text-slate-500 dark:text-dark-300">
            {{ stats.normal_accounts }} / {{ stats.total_accounts }} {{ st('prism.poolHealthy') }}
          </span>
        </div>
      </div>

      <span class="rounded-full bg-primary-500/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-primary-700 dark:bg-primary-400/16 dark:text-primary-200">
        {{ stats.hourly_active_users }} {{ st('prism.poolHourlyUsers') }}
      </span>
    </div>

    <!-- Segmented Optical Health Bar -->
    <div class="mt-4">
      <div class="flex h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
        <div
          v-if="segments.normal > 0"
          class="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-500"
          :style="{ width: `${segments.normal}%` }"
        ></div>
        <div
          v-if="segments.ratelimit > 0"
          class="h-full bg-amber-400 transition-all duration-500"
          :style="{ width: `${segments.ratelimit}%` }"
        ></div>
        <div
          v-if="segments.overload > 0"
          class="h-full bg-orange-400 transition-all duration-500"
          :style="{ width: `${segments.overload}%` }"
        ></div>
        <div
          v-if="segments.error > 0"
          class="h-full bg-rose-500 transition-all duration-500"
          :style="{ width: `${segments.error}%` }"
        ></div>
      </div>

      <!-- Status Legend Pills (2x2 grid prevents narrow-column label truncation in EN/ZH) -->
      <div class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-[11px]">
        <div class="flex items-center justify-between gap-1 text-slate-700 dark:text-dark-200">
          <span class="inline-flex items-center gap-1.5 truncate">
            <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"></span>
            <span class="truncate text-[10px]">{{ st('prism.poolHealthy') }}</span>
          </span>
          <span class="font-semibold tabular-nums">{{ stats.normal_accounts }}</span>
        </div>

        <div class="flex items-center justify-between gap-1 text-slate-700 dark:text-dark-200">
          <span class="inline-flex items-center gap-1.5 truncate">
            <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"></span>
            <span class="truncate text-[10px]">{{ st('prism.poolRatelimit') }}</span>
          </span>
          <span class="font-semibold tabular-nums">{{ stats.ratelimit_accounts }}</span>
        </div>

        <div class="flex items-center justify-between gap-1 text-slate-700 dark:text-dark-200">
          <span class="inline-flex items-center gap-1.5 truncate">
            <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400"></span>
            <span class="truncate text-[10px]">{{ st('prism.poolOverload') }}</span>
          </span>
          <span class="font-semibold tabular-nums">{{ stats.overload_accounts }}</span>
        </div>

        <div class="flex items-center justify-between gap-1 text-slate-700 dark:text-dark-200">
          <span class="inline-flex items-center gap-1.5 truncate">
            <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500"></span>
            <span class="truncate text-[10px]">{{ st('prism.poolError') }}</span>
          </span>
          <span class="font-semibold tabular-nums">{{ stats.error_accounts }}</span>
        </div>
      </div>
    </div>

    <!-- Bottom Cache Read Efficiency + Quick Actions -->
    <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.08]">
      <div class="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-dark-200">
        <span>{{ st('prism.poolCacheHit') }}</span>
        <span
          data-testid="pool-cache-hit-percent"
          class="rounded-full bg-sky-500/12 px-2 py-0.5 font-semibold tabular-nums text-sky-700 dark:bg-sky-400/16 dark:text-sky-200"
        >
          {{ cacheHitPercent }}%
        </span>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          data-testid="pool-manage-accounts"
          @click="router.push('/admin/accounts')"
          class="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-semibold text-slate-800 ring-1 ring-black/[0.07] transition-colors hover:bg-white dark:bg-white/[0.07] dark:text-white dark:ring-white/14 dark:hover:bg-white/[0.14]"
        >
          <span>{{ st('prism.poolManageAccounts') }}</span>
          <Icon name="chevronRight" size="xs" class="opacity-60" />
        </button>
        <button
          type="button"
          data-testid="pool-open-ops"
          @click="router.push('/admin/ops')"
          class="inline-flex items-center gap-1 rounded-full bg-primary-500/12 px-2.5 py-1 text-[11px] font-semibold text-primary-700 ring-1 ring-primary-500/25 transition-colors hover:bg-primary-500/20 dark:bg-primary-400/16 dark:text-primary-200 dark:ring-primary-400/30 dark:hover:bg-primary-400/25"
        >
          <span>{{ st('prism.poolOpenOps') }}</span>
        </button>
      </div>
    </div>
  </LiquidGlassSurface>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '@/components/icons/Icon.vue'
import type { DashboardStats } from '@/types'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import { useSpatialI18n } from '../locales'

const props = defineProps<{
  stats: DashboardStats
}>()

const router = useRouter()
const { st } = useSpatialI18n()

const safeTotal = computed(() => Math.max(0, props.stats.total_accounts || 0))

const healthPercent = computed(() => {
  if (safeTotal.value <= 0) return 0
  return Math.max(0, Math.min(100, Math.round(((props.stats.normal_accounts || 0) / safeTotal.value) * 100)))
})

const segments = computed(() => {
  const total = safeTotal.value
  if (total <= 0) {
    return { normal: 0, ratelimit: 0, overload: 0, error: 0 }
  }
  const normal = Math.max(0, props.stats.normal_accounts || 0)
  const ratelimit = Math.max(0, props.stats.ratelimit_accounts || 0)
  const overload = Math.max(0, props.stats.overload_accounts || 0)
  const error = Math.max(0, props.stats.error_accounts || 0)
  const denom = Math.max(total, normal + ratelimit + overload + error)
  const pct = (n: number) => Math.max(0, Math.min(100, (n / denom) * 100))
  return {
    normal: pct(normal),
    ratelimit: pct(ratelimit),
    overload: pct(overload),
    error: pct(error)
  }
})

const cacheHitPercent = computed(() => {
  const todayRead = Math.max(0, props.stats.today_cache_read_tokens || 0)
  const todayCreation = Math.max(0, props.stats.today_cache_creation_tokens || 0)
  const todayInput = Math.max(0, props.stats.today_input_tokens || 0)
  const todayBase = todayRead + todayCreation + todayInput
  if (todayBase > 0) {
    return Math.max(0, Math.min(100, Math.round((todayRead / todayBase) * 100)))
  }
  const totalRead = Math.max(0, props.stats.total_cache_read_tokens || 0)
  const totalCreation = Math.max(0, props.stats.total_cache_creation_tokens || 0)
  const totalInput = Math.max(0, props.stats.total_input_tokens || 0)
  const totalBase = totalRead + totalCreation + totalInput
  if (totalBase > 0) {
    return Math.max(0, Math.min(100, Math.round((totalRead / totalBase) * 100)))
  }
  return 0
})
</script>
