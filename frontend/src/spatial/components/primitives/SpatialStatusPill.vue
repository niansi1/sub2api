<template>
  <span
    class="sp-status-pill sp-tabular"
    :class="[
      `sp-status-pill--${size}`,
      mono && 'sp-status-pill--mono',
      liteMode && 'sp-status-pill--lite'
    ]"
    :data-tone="tone"
  >
    <slot name="icon">
      <span v-if="dot" class="sp-status-dot-wrap" aria-hidden="true">
        <span v-if="pulse && !liteMode" class="sp-status-halo"></span>
        <span class="sp-status-dot"></span>
      </span>
    </slot>
    <span class="sp-status-text">
      <slot>{{ label }}</slot>
    </span>
  </span>
</template>

<script setup lang="ts">
import { usePerformanceMode } from '../../composables/usePerformanceMode'

export type SpatialStatusTone = 'ok' | 'warn' | 'err' | 'info' | 'neutral'
export type SpatialStatusSize = 'xs' | 'sm' | 'md'

export interface SpatialStatusPillProps {
  tone?: SpatialStatusTone
  label?: string
  pulse?: boolean
  dot?: boolean
  size?: SpatialStatusSize
  mono?: boolean
}

withDefaults(defineProps<SpatialStatusPillProps>(), {
  tone: 'neutral',
  label: undefined,
  pulse: false,
  dot: true,
  size: 'sm',
  mono: false
})

const { liteMode } = usePerformanceMode()
</script>

<style scoped>
.sp-status-pill {
  --sp-tone-rgb: var(--tone-neutral-rgb);
  --sp-tone-fg: var(--tone-neutral-fg);

  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: var(--radius-pill);
  font-weight: 600;
  line-height: 1.1;
  white-space: nowrap;
  color: var(--sp-tone-fg);
  background: rgb(var(--sp-tone-rgb) / 0.12);
  border: 1px solid rgb(var(--sp-tone-rgb) / 0.28);
}

.sp-status-pill[data-tone='ok'] {
  --sp-tone-rgb: var(--tone-ok-rgb);
  --sp-tone-fg: var(--tone-ok-fg);
}

.sp-status-pill[data-tone='warn'] {
  --sp-tone-rgb: var(--tone-warn-rgb);
  --sp-tone-fg: var(--tone-warn-fg);
}

.sp-status-pill[data-tone='err'] {
  --sp-tone-rgb: var(--tone-err-rgb);
  --sp-tone-fg: var(--tone-err-fg);
}

.sp-status-pill[data-tone='info'] {
  --sp-tone-rgb: var(--tone-info-rgb);
  --sp-tone-fg: var(--tone-info-fg);
}

.sp-status-pill[data-tone='neutral'] {
  --sp-tone-rgb: var(--tone-neutral-rgb);
  --sp-tone-fg: var(--tone-neutral-fg);
}

.sp-status-pill--xs {
  padding: 0.18rem 0.5rem;
  font-size: 10.5px;
}

.sp-status-pill--sm {
  padding: 0.26rem 0.65rem;
  font-size: 11.5px;
}

.sp-status-pill--md {
  padding: 0.36rem 0.8rem;
  font-size: 12.5px;
}

.sp-status-pill--mono {
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  letter-spacing: 0.02em;
}

.sp-status-dot-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.48rem;
  height: 0.48rem;
  flex-shrink: 0;
}

.sp-status-dot {
  position: relative;
  width: 0.44rem;
  height: 0.44rem;
  border-radius: var(--radius-pill);
  background: rgb(var(--sp-tone-rgb));
}

.sp-status-halo {
  position: absolute;
  inset: -3px;
  border-radius: var(--radius-pill);
  background: rgb(var(--sp-tone-rgb) / 0.42);
  animation: sp-status-pulse 2.2s var(--ease-enter) infinite;
}

@keyframes sp-status-pulse {
  0% {
    transform: scale(0.75);
    opacity: 0.8;
  }
  70%,
  100% {
    transform: scale(1.9);
    opacity: 0;
  }
}

.sp-status-text {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

/* Lite Performance Mode */
.sp-status-pill--lite,
:global(html[data-ui-effects='lite']) .sp-status-pill,
:global(html.ui-lite-mode) .sp-status-pill {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

.sp-status-pill--lite .sp-status-halo,
:global(html[data-ui-effects='lite']) .sp-status-halo,
:global(html.ui-lite-mode) .sp-status-halo {
  display: none;
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  .sp-status-halo {
    animation: none;
    opacity: 0.3;
    transform: scale(1.2);
  }
}

@media (forced-colors: active) {
  .sp-status-pill {
    background: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
  }

  .sp-status-dot {
    background: CanvasText;
    forced-color-adjust: none;
  }

  .sp-status-halo {
    display: none;
  }
}
</style>
