<template>
  <div
    ref="tablistRef"
    role="tablist"
    aria-orientation="horizontal"
    :aria-label="ariaLabel"
    class="sp-segmented"
    :class="[
      `sp-segmented--${size}`,
      fullWidth && 'sp-segmented--full',
      disabled && 'sp-segmented--disabled',
      liteMode && 'sp-segmented--lite'
    ]"
    :data-positioned="gliderPositioned && !liteMode ? '1' : undefined"
  >
    <span
      v-if="!liteMode"
      class="arc-segmented-glider"
      aria-hidden="true"
      :data-positioned="gliderPositioned ? '1' : undefined"
      :style="gliderStyle"
    ></span>

    <button
      v-for="(option, index) in options"
      :key="String(option.value)"
      :ref="(el) => setButtonRef(el, index)"
      type="button"
      role="tab"
      class="sp-segmented-btn"
      :aria-selected="isSelected(option.value)"
      :aria-label="option.ariaLabel"
      :tabindex="isSelected(option.value) ? 0 : -1"
      :disabled="disabled || option.disabled"
      @click="selectOption(option)"
      @keydown="handleKeydown($event, index)"
    >
      <slot
        name="option"
        :option="option"
        :active="isSelected(option.value)"
        :index="index"
      >
        <span class="sp-segmented-label">{{ option.label }}</span>
        <span v-if="option.badge !== undefined" class="sp-segmented-badge sp-tabular">
          {{ option.badge }}
        </span>
      </slot>
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ComponentPublicInstance
} from 'vue'
import { usePerformanceMode } from '../../composables/usePerformanceMode'

export type SpatialSegmentedValue = string | number
export type SpatialSegmentedSize = 'sm' | 'md'

export interface SpatialSegmentedOption<T extends SpatialSegmentedValue = SpatialSegmentedValue> {
  value: T
  label: string
  disabled?: boolean
  badge?: string | number
  ariaLabel?: string
}

export interface SpatialSegmentedControlProps {
  modelValue: SpatialSegmentedValue
  options: ReadonlyArray<SpatialSegmentedOption>
  size?: SpatialSegmentedSize
  fullWidth?: boolean
  disabled?: boolean
  ariaLabel?: string
}

const props = withDefaults(defineProps<SpatialSegmentedControlProps>(), {
  size: 'md',
  fullWidth: false,
  disabled: false,
  ariaLabel: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: SpatialSegmentedValue): void
  (e: 'change', value: SpatialSegmentedValue): void
}>()

const { liteMode } = usePerformanceMode()

const tablistRef = ref<HTMLElement | null>(null)
const buttonRefs: Array<HTMLButtonElement | null> = []
const gliderLeft = ref(0)
const gliderWidth = ref(0)
const gliderPositioned = ref(false)

let resizeObserver: ResizeObserver | null = null

const gliderStyle = computed(() =>
  gliderPositioned.value
    ? {
        width: `${gliderWidth.value}px`,
        transform: `translate3d(${gliderLeft.value}px, 0, 0)`
      }
    : undefined
)

function setButtonRef(el: Element | ComponentPublicInstance | null, index: number): void {
  buttonRefs[index] = el instanceof HTMLButtonElement ? el : null
}

function isSelected(value: SpatialSegmentedValue): boolean {
  return props.modelValue === value
}

function selectOption(option: SpatialSegmentedOption): void {
  if (props.disabled || option.disabled) return
  if (option.value === props.modelValue) return
  emit('update:modelValue', option.value)
  emit('change', option.value)
}

function findNextEnabledIndex(startIndex: number, step: 1 | -1): number {
  const len = props.options.length
  if (len === 0) return -1
  for (let i = 1; i <= len; i += 1) {
    const idx = (startIndex + step * i + len) % len
    const opt = props.options[idx]
    if (opt && !opt.disabled) return idx
  }
  return -1
}

function findEdgeEnabledIndex(fromStart: boolean): number {
  const len = props.options.length
  if (fromStart) {
    for (let i = 0; i < len; i += 1) {
      if (!props.options[i]?.disabled) return i
    }
  } else {
    for (let i = len - 1; i >= 0; i -= 1) {
      if (!props.options[i]?.disabled) return i
    }
  }
  return -1
}

function handleKeydown(event: KeyboardEvent, currentIndex: number): void {
  if (props.disabled || props.options.length === 0) return

  let targetIndex = -1
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    targetIndex = findNextEnabledIndex(currentIndex, 1)
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    targetIndex = findNextEnabledIndex(currentIndex, -1)
  } else if (event.key === 'Home') {
    targetIndex = findEdgeEnabledIndex(true)
  } else if (event.key === 'End') {
    targetIndex = findEdgeEnabledIndex(false)
  } else {
    return
  }

  if (targetIndex < 0) return
  event.preventDefault()

  const targetOption = props.options[targetIndex]
  if (targetOption) {
    selectOption(targetOption)
    buttonRefs[targetIndex]?.focus()
  }
}

function measureGlider(): void {
  if (liteMode.value) {
    gliderPositioned.value = false
    return
  }
  const activeIdx = props.options.findIndex((opt) => opt.value === props.modelValue)
  const activeBtn = activeIdx >= 0 ? buttonRefs[activeIdx] : null
  if (!activeBtn) {
    gliderPositioned.value = false
    return
  }
  const width = activeBtn.offsetWidth
  if (width <= 0) {
    gliderPositioned.value = false
    return
  }
  gliderLeft.value = activeBtn.offsetLeft
  gliderWidth.value = width
  gliderPositioned.value = true
}

function observeLayout(): void {
  resizeObserver?.disconnect()
  if (liteMode.value || typeof ResizeObserver === 'undefined') return

  resizeObserver = new ResizeObserver(() => {
    measureGlider()
  })
  if (tablistRef.value) {
    resizeObserver.observe(tablistRef.value)
  }
  for (const btn of buttonRefs) {
    if (btn) resizeObserver.observe(btn)
  }
}

watch(
  () => [props.modelValue, props.options.length, props.size, props.fullWidth, liteMode.value],
  async () => {
    await nextTick()
    measureGlider()
    observeLayout()
  }
)

onMounted(() => {
  buttonRefs.length = props.options.length
  measureGlider()
  observeLayout()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<style scoped>
.sp-segmented {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-pill);
  background: var(--sp-control-fill);
  border: 1px solid var(--sp-control-border);
  box-shadow: var(--sp-control-shadow);
  -webkit-backdrop-filter: var(--lg-filter-control);
  backdrop-filter: var(--lg-filter-control);
  isolation: isolate;
}

.sp-segmented--full {
  display: flex;
  width: 100%;
}

.sp-segmented--full .sp-segmented-btn {
  flex: 1 1 0%;
}

.sp-segmented--disabled {
  opacity: 0.6;
  pointer-events: none;
}

.arc-segmented-glider {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  z-index: 0;
  border-radius: var(--radius-pill);
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.8) 100%);
  border: 1px solid rgba(255, 255, 255, 0.94);
  box-shadow:
    0 6px 16px -6px rgb(var(--lg-accent-strong-rgb) / 0.24),
    inset 0 1px 0 #ffffff;
  transition:
    transform 240ms var(--ease-enter),
    width 240ms var(--ease-enter),
    opacity var(--duration-fast) var(--ease-standard);
}

.arc-segmented-glider[data-positioned='1'] {
  opacity: 1;
}

:global(.dark) .arc-segmented-glider {
  background: linear-gradient(
    145deg,
    rgb(var(--lg-accent-rgb) / 0.3) 0%,
    rgb(var(--lg-accent-2-rgb) / 0.18) 100%
  );
  border-color: rgba(255, 255, 255, 0.24);
  box-shadow:
    0 6px 18px -6px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.34);
}

.sp-segmented-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  border: 1px solid transparent;
  border-radius: var(--radius-pill);
  background: transparent;
  color: rgb(71 85 105);
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    color var(--duration-fast) var(--ease-standard),
    background-color var(--duration-fast) var(--ease-standard);
}

.sp-segmented--sm .sp-segmented-btn {
  padding: 0.34rem 0.68rem;
  font-size: 11.5px;
}

.sp-segmented--md .sp-segmented-btn {
  padding: 0.48rem 0.9rem;
  font-size: 12.5px;
}

:global(.dark) .sp-segmented-btn {
  color: rgb(var(--color-dark-300));
}

.sp-segmented-btn:hover:not(:disabled):not([aria-selected='true']) {
  color: rgb(15 23 42);
}

:global(.dark) .sp-segmented-btn:hover:not(:disabled):not([aria-selected='true']) {
  color: #ffffff;
}

.sp-segmented-btn[aria-selected='true'] {
  color: rgb(15 23 42);
}

:global(.dark) .sp-segmented-btn[aria-selected='true'] {
  color: #ffffff;
}

/* Pre-paint / jsdom fallback when glider has not yet been measured */
.sp-segmented:not([data-positioned='1']) .sp-segmented-btn[aria-selected='true'] {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(255, 255, 255, 0.96);
  box-shadow: var(--shadow-resting);
}

:global(.dark) .sp-segmented:not([data-positioned='1']) .sp-segmented-btn[aria-selected='true'] {
  background: rgb(var(--lg-accent-rgb) / 0.28);
  border-color: rgba(255, 255, 255, 0.24);
}

.sp-segmented-btn:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.sp-segmented-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sp-segmented-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.15rem;
  padding: 0.1rem 0.35rem;
  border-radius: var(--radius-pill);
  font-size: 10px;
  font-weight: 700;
  background: rgb(var(--lg-accent-rgb) / 0.16);
  color: rgb(var(--color-primary-700));
}

:global(.dark) .sp-segmented-badge {
  background: rgb(var(--lg-accent-rgb) / 0.22);
  color: rgb(var(--color-primary-200));
}

/* Lite Performance Mode: instant flat matte pill, zero blur, zero sliding animation */
.sp-segmented--lite,
:global(html[data-ui-effects='lite']) .sp-segmented,
:global(html.ui-lite-mode) .sp-segmented {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background: var(--lite-surface-sunken);
  border-color: var(--lite-border-strong);
  box-shadow: none;
}

.sp-segmented--lite .sp-segmented-btn,
:global(html[data-ui-effects='lite']) .sp-segmented-btn,
:global(html.ui-lite-mode) .sp-segmented-btn {
  transition: none;
}

.sp-segmented--lite .sp-segmented-btn[aria-selected='true'],
:global(html[data-ui-effects='lite']) .sp-segmented-btn[aria-selected='true'],
:global(html.ui-lite-mode) .sp-segmented-btn[aria-selected='true'] {
  background: var(--lite-surface);
  border-color: var(--lite-border-strong);
  box-shadow: var(--shadow-resting);
}

@media (prefers-reduced-motion: reduce) {
  .arc-segmented-glider,
  .sp-segmented-btn {
    transition: none;
  }
}

@media (forced-colors: active) {
  .sp-segmented {
    background: Canvas;
    border: 1px solid CanvasText;
    box-shadow: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .arc-segmented-glider {
    display: none;
  }

  .sp-segmented-btn[aria-selected='true'] {
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
    forced-color-adjust: none;
  }

  .sp-segmented-btn:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
}
</style>
