<template>
  <button
    :id="id"
    type="button"
    role="switch"
    class="sp-switch"
    :class="[
      `sp-switch--${size}`,
      modelValue && 'sp-switch--checked',
      disabled && 'sp-switch--disabled',
      liteMode && 'sp-switch--lite'
    ]"
    :aria-checked="modelValue"
    :aria-label="computedAriaLabel"
    :disabled="disabled"
    @click="handleToggle"
  >
    <span class="sp-switch-track" aria-hidden="true">
      <span class="sp-switch-thumb"></span>
    </span>
    <span v-if="hasVisibleLabel" class="sp-switch-label">
      <slot>{{ label }}</slot>
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { usePerformanceMode } from '../../composables/usePerformanceMode'

export type SpatialSwitchSize = 'sm' | 'md'

export interface SpatialSwitchProps {
  modelValue: boolean
  disabled?: boolean
  size?: SpatialSwitchSize
  label?: string
  ariaLabel?: string
  id?: string
}

const props = withDefaults(defineProps<SpatialSwitchProps>(), {
  disabled: false,
  size: 'md',
  label: undefined,
  ariaLabel: undefined,
  id: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'change', value: boolean): void
}>()

const slots = useSlots()
const { liteMode } = usePerformanceMode()

const hasVisibleLabel = computed(() => Boolean(props.label) || Boolean(slots.default))
const computedAriaLabel = computed(() => props.ariaLabel || (!hasVisibleLabel.value ? props.label : undefined))

function handleToggle(): void {
  if (props.disabled) return
  const next = !props.modelValue
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<style scoped>
.sp-switch {
  --sp-track-w: 38px;
  --sp-track-h: 22px;
  --sp-thumb-size: 16px;
  --sp-thumb-shift: 16px;

  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  user-select: none;
  vertical-align: middle;
}

.sp-switch--sm {
  --sp-track-w: 32px;
  --sp-track-h: 18px;
  --sp-thumb-size: 12px;
  --sp-thumb-shift: 14px;
}

.sp-switch--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.sp-switch:focus-visible {
  outline: none;
}

.sp-switch:focus-visible .sp-switch-track {
  box-shadow: var(--focus-ring);
}

.sp-switch-track {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  width: var(--sp-track-w);
  height: var(--sp-track-h);
  padding: 2px;
  border-radius: var(--radius-pill);
  background: rgba(15, 23, 42, 0.14);
  border: 1px solid rgba(15, 23, 42, 0.12);
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.12);
  transition:
    background-color var(--duration-normal) var(--ease-standard),
    border-color var(--duration-normal) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

:global(.dark) .sp-switch-track {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45);
}

.sp-switch--checked .sp-switch-track {
  background: rgb(var(--lg-accent-strong-rgb));
  border-color: rgb(var(--lg-accent-rgb) / 0.65);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32);
}

:global(.dark) .sp-switch--checked .sp-switch-track {
  background: rgb(var(--lg-accent-rgb));
  border-color: rgb(var(--color-primary-200) / 0.5);
}

.sp-switch-thumb {
  width: var(--sp-thumb-size);
  height: var(--sp-thumb-size);
  border-radius: var(--radius-pill);
  background: #ffffff;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transform: translate3d(0, 0, 0);
  transition: transform var(--duration-normal) var(--ease-spring);
}

.sp-switch--checked .sp-switch-thumb {
  transform: translate3d(var(--sp-thumb-shift), 0, 0);
}

.sp-switch:active:not(:disabled) .sp-switch-thumb {
  transform: translate3d(0, 0, 0) scale(0.94);
}

.sp-switch--checked:active:not(:disabled) .sp-switch-thumb {
  transform: translate3d(var(--sp-thumb-shift), 0, 0) scale(0.94);
}

.sp-switch-label {
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.25;
}

.sp-switch--sm .sp-switch-label {
  font-size: 12px;
}

/* Lite Performance Mode */
.sp-switch--lite .sp-switch-track,
:global(html[data-ui-effects='lite']) .sp-switch-track,
:global(html.ui-lite-mode) .sp-switch-track {
  box-shadow: none;
  transition: background-color var(--duration-instant) var(--ease-standard);
}

.sp-switch--lite .sp-switch-thumb,
:global(html[data-ui-effects='lite']) .sp-switch-thumb,
:global(html.ui-lite-mode) .sp-switch-thumb {
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.22);
  transition: transform var(--duration-fast) var(--ease-standard);
}

@media (prefers-reduced-motion: reduce) {
  .sp-switch-track,
  .sp-switch-thumb {
    transition: none;
  }
}

@media (forced-colors: active) {
  .sp-switch-track {
    background: Canvas;
    border: 1px solid ButtonText;
    box-shadow: none;
    forced-color-adjust: none;
  }

  .sp-switch-thumb {
    background: ButtonText;
    box-shadow: none;
    forced-color-adjust: none;
  }

  .sp-switch--checked .sp-switch-track {
    background: Highlight;
    border-color: Highlight;
  }

  .sp-switch--checked .sp-switch-thumb {
    background: HighlightText;
  }

  .sp-switch:focus-visible .sp-switch-track {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
}
</style>
