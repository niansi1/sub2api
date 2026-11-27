<template>
  <LiquidGlassSurface variant="card" :interactive="false" class="p-4">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-dark-200">
        {{ t('dashboard.quickActions') }}
      </h2>
      <span class="h-1.5 w-1.5 rounded-full bg-primary-400"></span>
    </div>

    <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
      <button
        @click="router.push('/keys')"
        class="group flex w-full items-center gap-3 rounded-2xl border border-black/[0.05] bg-white/55 p-3 text-left transition-all hover:-translate-y-0.5 hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
      >
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-500/12 text-primary-600 dark:bg-primary-400/15 dark:text-primary-300">
          <Icon name="key" size="sm" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-xs font-semibold text-slate-900 dark:text-white">{{ t('dashboard.createApiKey') }}</span>
          <span class="block truncate text-[11px] text-slate-500 dark:text-dark-400">{{ t('dashboard.generateNewKey') }}</span>
        </span>
        <Icon name="chevronRight" size="xs" class="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-400" />
      </button>

      <button
        @click="router.push('/usage')"
        class="group flex w-full items-center gap-3 rounded-2xl border border-black/[0.05] bg-white/55 p-3 text-left transition-all hover:-translate-y-0.5 hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
      >
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300">
          <Icon name="chart" size="sm" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-xs font-semibold text-slate-900 dark:text-white">{{ t('dashboard.viewUsage') }}</span>
          <span class="block truncate text-[11px] text-slate-500 dark:text-dark-400">{{ t('dashboard.checkDetailedLogs') }}</span>
        </span>
        <Icon name="chevronRight" size="xs" class="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
      </button>

      <button
        v-if="canUseBatchImage"
        @click="router.push('/batch-image')"
        class="group flex w-full items-center gap-3 rounded-2xl border border-black/[0.05] bg-white/55 p-3 text-left transition-all hover:-translate-y-0.5 hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
      >
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300">
          <Icon name="sparkles" size="sm" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-xs font-semibold text-slate-900 dark:text-white">{{ t('dashboard.batchImageAgent') }}</span>
          <span class="block truncate text-[11px] text-slate-500 dark:text-dark-400">{{ t('dashboard.batchImageAgentDesc') }}</span>
        </span>
        <Icon name="chevronRight" size="xs" class="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-400" />
      </button>

      <button
        @click="router.push('/redeem')"
        class="group flex w-full items-center gap-3 rounded-2xl border border-black/[0.05] bg-white/55 p-3 text-left transition-all hover:-translate-y-0.5 hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
      >
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300">
          <Icon name="gift" size="sm" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-xs font-semibold text-slate-900 dark:text-white">{{ t('dashboard.redeemCode') }}</span>
          <span class="block truncate text-[11px] text-slate-500 dark:text-dark-400">{{ t('dashboard.addBalanceWithCode') }}</span>
        </span>
        <Icon name="chevronRight" size="xs" class="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-400" />
      </button>
    </div>
  </LiquidGlassSurface>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import LiquidGlassSurface from '../../../../components/LiquidGlassSurface.vue'
import Icon from '@/components/icons/Icon.vue'
import { useBatchImageAccess } from '@/composables/useBatchImageAccess'

const router = useRouter()
const { t } = useI18n()
const { canUseBatchImage, refreshBatchImageAccess } = useBatchImageAccess()

onMounted(() => {
  void refreshBatchImageAccess()
})
</script>
