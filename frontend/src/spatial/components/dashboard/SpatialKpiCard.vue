<template>
  <SpatialBentoCard
    :as="as"
    :variant="variant"
    :padding="padding"
    :interactive="interactive"
    :spotlight="spotlight"
    :tilt="tilt"
    class="sp-kpi-card"
    :class="[`sp-kpi-card--${size}`, liteMode && 'sp-kpi-card--lite']"
    :data-tone="tone"
  >
    <div class="sp-kpi-head">
      <span class="sp-kpi-kicker">
        <span v-if="index" class="sp-kpi-index sp-tabular">{{ index }} //</span>
        <span class="truncate">{{ label }}</span>
      </span>

      <div class="sp-kpi-badge-slot">
        <slot name="badge">
          <span v-if="delta" class="sp-kpi-delta sp-tabular">
            {{ delta }}
          </span>
          <span v-else-if="showDot" class="sp-kpi-dot" aria-hidden="true"></span>
        </slot>
      </div>
    </div>

    <div class="sp-kpi-value-row">
      <slot name="value">
        <p class="sp-kpi-figure sp-tabular" :class="{ 'lg-hero-title': hero }">
          {{ value }}
        </p>
        <span v-if="unit" class="sp-kpi-unit sp-tabular">
          {{ unit }}
        </span>
      </slot>
    </div>

    <div v-if="clampedProgress !== null" class="sp-kpi-meter" aria-hidden="true">
      <div class="sp-kpi-meter-fill" :style="{ width: `${clampedProgress}%` }"></div>
    </div>

    <div v-if="$slots.subline || subline" class="sp-kpi-subline">
      <slot name="subline">
        <span class="truncate">{{ subline }}</span>
      </slot>
    </div>

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </SpatialBentoCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  SpatialBentoCard,
  type SpatialBentoPadding,
  type SpatialBentoVariant
} from '../primitives'
import { usePerformanceMode } from '../../composables/usePerformanceMode'

export type SpatialKpiTone = 'accent' | 'ok' | 'warn' | 'err' | 'info' | 'neutral'
export type SpatialKpiSize = 'sm' | 'md' | 'lg'

export interface SpatialKpiCardProps {
  label: string
  value: string | number
  index?: string
  unit?: string
  subline?: string
  delta?: string
  tone?: SpatialKpiTone
  progress?: number | null
  size?: SpatialKpiSize
  variant?: SpatialBentoVariant
  padding?: SpatialBentoPadding
  interactive?: boolean
  spotlight?: boolean
  tilt?: boolean
  hero?: boolean
  showDot?: boolean
  as?: string
}

const props = withDefaults(defineProps<SpatialKpiCardProps>(), {
  index: undefined,
  unit: undefined,
  subline: undefined,
  delta: undefined,
  tone: 'accent',
  progress: null,
  size: 'md',
  variant: 'glass',
  padding: 'sm',
  interactive: true,
  spotlight: true,
  tilt: false,
  hero: false,
  showDot: true,
  as: 'div'
})

const { liteMode } = usePerformanceMode()

const clampedProgress = computed<number | null>(() => {
  if (props.progress === null || props.progress === undefined) return null
  if (!Number.isFinite(props.progress)) return 0
  return Math.max(0, Math.min(100, Math.round(props.progress)))
})
</script>

<style scoped>
.sp-kpi-card {
  --sp-kpi-tone-rgb: var(--lg-accent-rgb);
  --sp-kpi-tone-fg: rgb(var(--color-primary-700));
}

:global(.dark) .sp-kpi-card {
  --sp-kpi-tone-fg: rgb(var(--color-primary-200));
}

.sp-kpi-card[data-tone='ok'] {
  --sp-kpi-tone-rgb: var(--tone-ok-rgb);
  --sp-kpi-tone-fg: var(--tone-ok-fg);
}

.sp-kpi-card[data-tone='warn'] {
  --sp-kpi-tone-rgb: var(--tone-warn-rgb);
  --sp-kpi-tone-fg: var(--tone-warn-fg);
}

.sp-kpi-card[data-tone='err'] {
  --sp-kpi-tone-rgb: var(--tone-err-rgb);
  --sp-kpi-tone-fg: var(--tone-err-fg);
}

.sp-kpi-card[data-tone='info'] {
  --sp-kpi-tone-rgb: var(--tone-info-rgb);
  --sp-kpi-tone-fg: var(--tone-info-fg);
}

.sp-kpi-card[data-tone='neutral'] {
  --sp-kpi-tone-rgb: var(--tone-neutral-rgb);
  --sp-kpi-tone-fg: var(--tone-neutral-fg);
}

.sp-kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.sp-kpi-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgb(100 116 139);
}

:global(.dark) .sp-kpi-kicker {
  color: rgb(var(--color-dark-300));
}

.sp-kpi-index {
  color: var(--sp-kpi-tone-fg);
  opacity: 0.9;
}

.sp-kpi-badge-slot {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.sp-kpi-dot {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: var(--radius-pill);
  background: rgb(var(--sp-kpi-tone-rgb));
}

.sp-kpi-delta {
  display: inline-flex;
  align-items: center;
  padding: 0.12rem 0.45rem;
  border-radius: var(--radius-pill);
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--sp-kpi-tone-fg);
  background: rgb(var(--sp-kpi-tone-rgb) / 0.14);
  border: 1px solid rgb(var(--sp-kpi-tone-rgb) / 0.24);
}

.sp-kpi-value-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 0.5rem;
}

.sp-kpi-figure {
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.08;
  color: rgb(15 23 42);
}

:global(.dark) .sp-kpi-figure {
  color: #ffffff;
}

.sp-kpi-card--sm .sp-kpi-figure {
  font-size: 1.35rem;
}

.sp-kpi-card--md .sp-kpi-figure {
  font-size: 1.65rem;
}

.sp-kpi-card--lg .sp-kpi-figure {
  font-size: 2.15rem;
}

.sp-kpi-unit {
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  color: var(--sp-kpi-tone-fg);
}

.sp-kpi-meter {
  margin-top: 0.55rem;
  height: 4px;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: rgb(15 23 42 / 0.08);
}

:global(.dark) .sp-kpi-meter {
  background: rgb(255 255 255 / 0.1);
}

.sp-kpi-meter-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: linear-gradient(
    90deg,
    rgb(var(--sp-kpi-tone-rgb) / 0.78) 0%,
    rgb(var(--sp-kpi-tone-rgb)) 100%
  );
  transition: width var(--duration-considered) var(--ease-enter);
}

.sp-kpi-subline {
  margin-top: 0.45rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-width: 0;
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 11px;
  line-height: 1.35;
  color: rgb(100 116 139);
}

:global(.dark) .sp-kpi-subline {
  color: rgb(var(--color-dark-300));
}

.sp-kpi-card--lite .sp-kpi-meter-fill,
:global(html[data-ui-effects='lite']) .sp-kpi-meter-fill,
:global(html.ui-lite-mode) .sp-kpi-meter-fill {
  background: rgb(var(--sp-kpi-tone-rgb));
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .sp-kpi-meter-fill {
    transition: none;
  }
}

@media (forced-colors: active) {
  .sp-kpi-delta {
    background: Canvas;
    color: CanvasText;
    border-color: CanvasText;
  }

  .sp-kpi-meter {
    border: 1px solid CanvasText;
    background: Canvas;
  }

  .sp-kpi-meter-fill {
    background: Highlight;
    forced-color-adjust: none;
  }
}
</style>
