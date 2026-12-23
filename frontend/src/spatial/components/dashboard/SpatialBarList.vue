<template>
  <div
    class="sp-bar-list"
    :class="[compact && 'sp-bar-list--compact', liteMode && 'sp-bar-list--lite']"
    :data-tone="tone"
  >
    <!-- Loading Skeleton -->
    <div v-if="loading" class="sp-bar-skeletons" aria-busy="true">
      <div v-for="n in 4" :key="n" class="sp-bar-skeleton-row">
        <div class="sp-bar-skeleton-head">
          <span class="sp-bar-skeleton-label" :style="{ width: `${46 - n * 6}%` }"></span>
          <span class="sp-bar-skeleton-val"></span>
        </div>
        <div class="sp-bar-track">
          <div class="sp-bar-skeleton-fill" :style="{ width: `${82 - n * 16}%` }"></div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="visibleRows.length === 0" class="sp-bar-empty">
      <slot name="empty">
        <span class="sp-bar-empty-text">{{ emptyText }}</span>
      </slot>
    </div>

    <!-- Proportional Bar Rows -->
    <ul v-else class="sp-bar-items" role="list">
      <li v-for="(row, index) in visibleRows" :key="String(row.item.id)" class="sp-bar-li">
        <component
          :is="interactive && !row.item.disabled ? 'button' : 'div'"
          :type="interactive && !row.item.disabled ? 'button' : undefined"
          class="sp-bar-row"
          :class="[
            interactive && !row.item.disabled && 'sp-bar-row--interactive sp-focus-ring',
            row.item.disabled && 'sp-bar-row--muted'
          ]"
          :data-tone="row.item.tone || tone"
          @click="handleSelect(row.item, index)"
        >
          <div class="sp-bar-head">
            <div class="sp-bar-label-wrap">
              <span v-if="row.item.rank" class="sp-bar-rank sp-tabular">
                {{ row.item.rank }}
              </span>
              <span
                v-if="row.item.color"
                class="sp-bar-swatch"
                :style="{ backgroundColor: row.item.color }"
                aria-hidden="true"
              ></span>
              <slot name="label" :item="row.item" :index="index">
                <span class="sp-bar-label" :title="row.item.title || row.item.label">
                  {{ row.item.label }}
                </span>
              </slot>
            </div>

            <div class="sp-bar-metrics sp-tabular">
              <slot name="value" :item="row.item" :percent="row.sharePercent" :index="index">
                <span v-if="row.item.meta" class="sp-bar-meta">
                  {{ row.item.meta }}
                </span>
                <span class="sp-bar-value">
                  {{ row.item.valueText ?? row.safeValue.toLocaleString() }}
                </span>
                <span v-if="showPercent" class="sp-bar-pct">
                  {{ formatPercent(row.sharePercent) }}
                </span>
              </slot>
            </div>
          </div>

          <div class="sp-bar-track" aria-hidden="true">
            <div
              class="sp-bar-fill"
              :style="barFillStyle(row)"
            ></div>
          </div>
        </component>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePerformanceMode } from '../../composables/usePerformanceMode'

export type SpatialBarTone = 'accent' | 'ok' | 'warn' | 'err' | 'info' | 'neutral'

export interface SpatialBarListItem {
  id: string | number
  label: string
  value: number
  valueText?: string
  meta?: string
  rank?: string
  tone?: SpatialBarTone
  color?: string
  title?: string
  disabled?: boolean
}

export interface SpatialBarListProps {
  items: ReadonlyArray<SpatialBarListItem>
  maxValue?: number
  scaleMode?: 'max' | 'sum'
  tone?: SpatialBarTone
  showPercent?: boolean
  interactive?: boolean
  maxItems?: number
  loading?: boolean
  emptyText?: string
  compact?: boolean
}

const props = withDefaults(defineProps<SpatialBarListProps>(), {
  maxValue: undefined,
  scaleMode: 'max',
  tone: 'accent',
  showPercent: true,
  interactive: false,
  maxItems: 0,
  loading: false,
  emptyText: 'No data',
  compact: false
})

const emit = defineEmits<{
  (e: 'select', item: SpatialBarListItem, index: number): void
}>()

const { liteMode } = usePerformanceMode()

interface ComputedBarRow {
  item: SpatialBarListItem
  safeValue: number
  barWidthPercent: number
  sharePercent: number
}

const visibleRows = computed<ComputedBarRow[]>(() => {
  const source =
    props.maxItems && props.maxItems > 0 ? props.items.slice(0, props.maxItems) : props.items
  if (!source.length) return []

  const safeValues = source.map((item) => {
    const num = Number(item.value)
    return Number.isFinite(num) && num > 0 ? num : 0
  })

  const totalSum = props.items.reduce((sum, item) => {
    const num = Number(item.value)
    return sum + (Number.isFinite(num) && num > 0 ? num : 0)
  }, 0)

  const maxInSet = Math.max(0, ...safeValues)
  const explicitMax =
    props.maxValue !== undefined && Number.isFinite(props.maxValue) && props.maxValue > 0
      ? props.maxValue
      : undefined

  const widthDenominator =
    explicitMax ?? (props.scaleMode === 'sum' ? totalSum : maxInSet)

  const shareDenominator = explicitMax ?? totalSum

  return source.map((item, idx) => {
    const safeValue = safeValues[idx] ?? 0
    const rawWidth = widthDenominator > 0 ? (safeValue / widthDenominator) * 100 : 0
    const barWidthPercent =
      safeValue > 0 ? Math.min(100, Math.max(2, rawWidth)) : 0
    const sharePercent =
      shareDenominator > 0 ? Math.min(100, Math.max(0, (safeValue / shareDenominator) * 100)) : 0

    return {
      item,
      safeValue,
      barWidthPercent,
      sharePercent
    }
  })
})

function barFillStyle(row: ComputedBarRow): Record<string, string> {
  const style: Record<string, string> = {
    width: `${row.barWidthPercent.toFixed(1)}%`
  }
  if (row.item.color) {
    style.background = row.item.color
  }
  return style
}

function formatPercent(pct: number): string {
  if (pct >= 10) return `${pct.toFixed(0)}%`
  if (pct > 0 && pct < 0.1) return '<0.1%'
  return `${pct.toFixed(1)}%`
}

function handleSelect(item: SpatialBarListItem, index: number): void {
  if (!props.interactive || item.disabled) return
  emit('select', item, index)
}
</script>

<style scoped>
.sp-bar-list {
  --sp-bar-rgb: var(--lg-accent-rgb);
  width: 100%;
}

.sp-bar-items {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.sp-bar-list--compact .sp-bar-items {
  gap: 0.4rem;
}

.sp-bar-li {
  margin: 0;
  padding: 0;
}

.sp-bar-row {
  --sp-bar-rgb: var(--lg-accent-rgb);
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
  width: 100%;
  padding: 0.42rem 0.55rem;
  border-radius: var(--radius-control);
  border: 1px solid transparent;
  background: transparent;
  text-align: left;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    border-color var(--duration-fast) var(--ease-standard);
}

.sp-bar-list--compact .sp-bar-row {
  padding: 0.28rem 0.4rem;
  gap: 0.25rem;
}

.sp-bar-row[data-tone='ok'] {
  --sp-bar-rgb: var(--tone-ok-rgb);
}

.sp-bar-row[data-tone='warn'] {
  --sp-bar-rgb: var(--tone-warn-rgb);
}

.sp-bar-row[data-tone='err'] {
  --sp-bar-rgb: var(--tone-err-rgb);
}

.sp-bar-row[data-tone='info'] {
  --sp-bar-rgb: var(--tone-info-rgb);
}

.sp-bar-row[data-tone='neutral'] {
  --sp-bar-rgb: var(--tone-neutral-rgb);
}

.sp-bar-row--interactive {
  cursor: pointer;
}

.sp-bar-row--interactive:hover {
  background: rgb(15 23 42 / 0.04);
  border-color: var(--sp-hairline);
}

:global(.dark) .sp-bar-row--interactive:hover {
  background: rgb(255 255 255 / 0.05);
  border-color: rgb(255 255 255 / 0.1);
}

.sp-bar-row--muted {
  opacity: 0.72;
}

.sp-bar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  min-width: 0;
}

.sp-bar-label-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  flex: 1 1 auto;
}

.sp-bar-rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.35rem;
  padding: 0.05rem 0.28rem;
  border-radius: 6px;
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  color: rgb(100 116 139);
  background: rgb(15 23 42 / 0.05);
}

:global(.dark) .sp-bar-rank {
  color: rgb(var(--color-dark-300));
  background: rgb(255 255 255 / 0.07);
}

.sp-bar-swatch {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: var(--radius-pill);
  flex-shrink: 0;
}

.sp-bar-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: rgb(15 23 42);
}

:global(.dark) .sp-bar-label {
  color: #ffffff;
}

.sp-bar-metrics {
  display: inline-flex;
  align-items: baseline;
  gap: 0.45rem;
  flex-shrink: 0;
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 11px;
}

.sp-bar-meta {
  color: rgb(100 116 139);
  font-size: 10.5px;
}

:global(.dark) .sp-bar-meta {
  color: rgb(var(--color-dark-400));
}

.sp-bar-value {
  font-weight: 700;
  color: rgb(15 23 42);
}

:global(.dark) .sp-bar-value {
  color: rgb(var(--color-dark-50));
}

.sp-bar-pct {
  min-width: 2.35rem;
  text-align: right;
  font-size: 10.5px;
  font-weight: 600;
  color: rgb(100 116 139);
}

:global(.dark) .sp-bar-pct {
  color: rgb(var(--color-dark-300));
}

.sp-bar-track {
  height: 5px;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: rgb(15 23 42 / 0.07);
}

:global(.dark) .sp-bar-track {
  background: rgb(255 255 255 / 0.09);
}

.sp-bar-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: linear-gradient(
    90deg,
    rgb(var(--sp-bar-rgb) / 0.8) 0%,
    rgb(var(--sp-bar-rgb)) 100%
  );
  transition: width var(--duration-considered) var(--ease-enter);
}

.sp-bar-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 6.5rem;
  padding: 1rem;
  border-radius: var(--radius-control);
  border: 1px dashed var(--sp-hairline);
  text-align: center;
}

.sp-bar-empty-text {
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 11.5px;
  color: rgb(100 116 139);
}

:global(.dark) .sp-bar-empty-text {
  color: rgb(var(--color-dark-400));
}

/* Loading skeletons */
.sp-bar-skeletons {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.sp-bar-skeleton-row {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.3rem 0.45rem;
}

.sp-bar-skeleton-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.sp-bar-skeleton-label,
.sp-bar-skeleton-val,
.sp-bar-skeleton-fill {
  border-radius: var(--radius-pill);
  background: rgb(15 23 42 / 0.09);
}

:global(.dark) .sp-bar-skeleton-label,
:global(.dark) .sp-bar-skeleton-val,
:global(.dark) .sp-bar-skeleton-fill {
  background: rgb(255 255 255 / 0.1);
}

.sp-bar-skeleton-label {
  height: 10px;
}

.sp-bar-skeleton-val {
  height: 10px;
  width: 3.5rem;
}

.sp-bar-skeleton-fill {
  height: 100%;
}

/* Lite Performance Mode: zero blur, instant crisp flat fill */
.sp-bar-list--lite .sp-bar-row,
.sp-bar-list--lite .sp-bar-fill,
:global(html[data-ui-effects='lite']) .sp-bar-row,
:global(html[data-ui-effects='lite']) .sp-bar-fill,
:global(html.ui-lite-mode) .sp-bar-row,
:global(html.ui-lite-mode) .sp-bar-fill {
  transition: none;
}

.sp-bar-list--lite .sp-bar-fill,
:global(html[data-ui-effects='lite']) .sp-bar-fill,
:global(html.ui-lite-mode) .sp-bar-fill {
  background: rgb(var(--sp-bar-rgb));
}

.sp-bar-list--lite .sp-bar-row--interactive:hover,
:global(html[data-ui-effects='lite']) .sp-bar-row--interactive:hover,
:global(html.ui-lite-mode) .sp-bar-row--interactive:hover {
  background: var(--lite-surface-sunken);
  border-color: var(--lite-border);
}

@media (prefers-reduced-motion: reduce) {
  .sp-bar-row,
  .sp-bar-fill {
    transition: none;
  }
}

@media (forced-colors: active) {
  .sp-bar-track {
    border: 1px solid CanvasText;
    background: Canvas;
  }

  .sp-bar-fill {
    background: Highlight;
    forced-color-adjust: none;
  }

  .sp-bar-row--interactive:hover {
    border-color: Highlight;
  }
}
</style>
