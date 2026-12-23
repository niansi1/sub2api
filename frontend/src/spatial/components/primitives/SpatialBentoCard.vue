<template>
  <component
    :is="as"
    ref="cardRef"
    class="sp-bento-card"
    :class="[
      `sp-bento-card--${variant}`,
      `sp-bento-card--pad-${padding}`,
      interactive && !liteMode && 'sp-bento-card--interactive',
      tiltActive && 'sp-bento-card--tilt',
      isHovered && canTrackPointer && 'sp-bento-card--hovered',
      liteMode && 'sp-bento-card--lite'
    ]"
    :style="cardStyle"
    @pointerenter="handlePointerEnter"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
  >
    <span
      v-if="canTrackPointer && spotlight"
      class="sp-bento-spotlight"
      aria-hidden="true"
    ></span>
    <span
      v-if="tiltActive"
      class="sp-bento-sheen"
      aria-hidden="true"
    ></span>

    <div v-if="$slots.header" class="sp-bento-header">
      <slot name="header" />
    </div>

    <div class="sp-bento-body">
      <slot />
    </div>

    <div v-if="$slots.footer" class="sp-bento-footer">
      <slot name="footer" />
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePerformanceMode } from '../../composables/usePerformanceMode'

export type SpatialBentoVariant = 'glass' | 'elevated' | 'recessed' | 'flat'
export type SpatialBentoPadding = 'none' | 'sm' | 'md' | 'lg'

export interface SpatialBentoCardProps {
  /** Root element tag (default: `'div'`). */
  as?: string
  /** Surface elevation style (default: `'glass'`). */
  variant?: SpatialBentoVariant
  /** Inner spacing preset (default: `'md'`). */
  padding?: SpatialBentoPadding
  /** Enable cursor-following radial spotlight on fine pointers (default: `true`). */
  spotlight?: boolean
  /** Enable subtle 3D tilt + specular sheen on fine pointers (default: `false`). */
  tilt?: boolean
  /** Maximum 3D tilt angle in degrees when `tilt` is enabled (default: `4`). */
  maxTiltDeg?: number
  /** Subtle hover elevation / border accent (default: `true`). */
  interactive?: boolean
  /** Optional CSS color override for spotlight tint. */
  spotlightColor?: string
}

const props = withDefaults(defineProps<SpatialBentoCardProps>(), {
  as: 'div',
  variant: 'glass',
  padding: 'md',
  spotlight: true,
  tilt: false,
  maxTiltDeg: 4,
  interactive: true,
  spotlightColor: undefined
})

const { liteMode } = usePerformanceMode()

const cardRef = ref<HTMLElement | null>(null)
const isHovered = ref(false)
const pointerX = ref(50)
const pointerY = ref(20)
const tiltX = ref(0)
const tiltY = ref(0)
const finePointer = ref(false)
const reducedMotion = ref(false)

let rafId = 0
let pendingClientX = 0
let pendingClientY = 0
let fineMq: MediaQueryList | null = null
let motionMq: MediaQueryList | null = null

const canTrackPointer = computed(
  () =>
    !liteMode.value &&
    finePointer.value &&
    !reducedMotion.value &&
    (props.spotlight || props.tilt)
)

const tiltActive = computed(() => canTrackPointer.value && props.tilt)

const cardStyle = computed<Record<string, string> | undefined>(() => {
  if (!canTrackPointer.value) return undefined
  const style: Record<string, string> = {
    '--sp-mx': `${pointerX.value.toFixed(1)}%`,
    '--sp-my': `${pointerY.value.toFixed(1)}%`
  }
  if (props.tilt) {
    style['--sp-rx'] = `${tiltX.value.toFixed(2)}deg`
    style['--sp-ry'] = `${tiltY.value.toFixed(2)}deg`
  }
  if (props.spotlightColor) {
    style['--sp-spotlight-color'] = props.spotlightColor
  }
  return style
})

function cancelPendingFrame(): void {
  if (rafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function resetPointer(): void {
  cancelPendingFrame()
  isHovered.value = false
  pointerX.value = 50
  pointerY.value = 20
  tiltX.value = 0
  tiltY.value = 0
}

function flushPointer(): void {
  rafId = 0
  if (!cardRef.value || !canTrackPointer.value) return
  const rect = cardRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const nx = Math.max(0, Math.min(1, (pendingClientX - rect.left) / rect.width))
  const ny = Math.max(0, Math.min(1, (pendingClientY - rect.top) / rect.height))
  pointerX.value = nx * 100
  pointerY.value = ny * 100

  if (props.tilt) {
    const maxDeg = Math.max(0, Math.min(10, props.maxTiltDeg))
    tiltX.value = (0.5 - ny) * maxDeg * 2
    tiltY.value = (nx - 0.5) * maxDeg * 2
  }
}

function handlePointerEnter(event: PointerEvent): void {
  if (!canTrackPointer.value || event.pointerType === 'touch') return
  isHovered.value = true
}

function handlePointerMove(event: PointerEvent): void {
  if (!canTrackPointer.value || event.pointerType === 'touch' || !cardRef.value) return
  pendingClientX = event.clientX
  pendingClientY = event.clientY
  if (rafId) return
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    rafId = window.requestAnimationFrame(flushPointer)
  } else {
    flushPointer()
  }
}

function handlePointerLeave(): void {
  resetPointer()
}

function syncMedia(): void {
  if (fineMq) finePointer.value = fineMq.matches
  if (motionMq) reducedMotion.value = motionMq.matches
  if (!canTrackPointer.value) {
    resetPointer()
  }
}

watch(liteMode, (isLite) => {
  if (isLite) resetPointer()
})

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    syncMedia()
    fineMq.addEventListener?.('change', syncMedia)
    motionMq.addEventListener?.('change', syncMedia)
  }
})

onBeforeUnmount(() => {
  cancelPendingFrame()
  fineMq?.removeEventListener?.('change', syncMedia)
  motionMq?.removeEventListener?.('change', syncMedia)
})
</script>

<style scoped>
.sp-bento-card {
  --sp-mx: 50%;
  --sp-my: 20%;
  --sp-rx: 0deg;
  --sp-ry: 0deg;
  --sp-spotlight-color: rgb(var(--lg-accent-rgb) / 0.22);

  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  isolation: isolate;
  border-radius: var(--radius-card);
  background: var(--sp-card-fill);
  border: 1px solid var(--sp-card-border);
  box-shadow: var(--sp-card-shadow);
  -webkit-backdrop-filter: var(--lg-filter-card);
  backdrop-filter: var(--lg-filter-card);
  transition:
    transform var(--duration-considered) var(--ease-enter),
    box-shadow var(--duration-considered) var(--ease-standard),
    border-color var(--duration-normal) var(--ease-standard);
}

.sp-bento-card--elevated {
  background: var(--sp-glass-fill);
  box-shadow: var(--shadow-raised);
}

.sp-bento-card--recessed {
  background: var(--sp-control-fill);
  border-color: var(--sp-control-border);
  box-shadow: var(--sp-control-shadow);
  -webkit-backdrop-filter: var(--lg-filter-control);
  backdrop-filter: var(--lg-filter-control);
}

.sp-bento-card--flat {
  background: var(--lite-surface);
  border-color: var(--lite-border);
  box-shadow: var(--shadow-resting);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

.sp-bento-card--pad-none {
  padding: 0;
}

.sp-bento-card--pad-sm {
  padding: 0.875rem;
}

.sp-bento-card--pad-md {
  padding: 1.25rem;
}

.sp-bento-card--pad-lg {
  padding: 1.5rem;
}

.sp-bento-card--interactive:hover {
  transform: translateY(-2px);
  border-color: rgb(var(--lg-accent-rgb) / 0.42);
  box-shadow: var(--sp-glass-shadow-hover);
}

.sp-bento-card--tilt.sp-bento-card--hovered {
  transform: perspective(900px) rotateX(var(--sp-rx)) rotateY(var(--sp-ry)) translateY(-2px);
}

.sp-bento-spotlight {
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    280px circle at var(--sp-mx) var(--sp-my),
    var(--sp-spotlight-color) 0%,
    rgb(var(--lg-accent-2-rgb) / 0.08) 42%,
    transparent 74%
  );
  transition: opacity var(--duration-considered) var(--ease-standard);
}

.sp-bento-card--hovered .sp-bento-spotlight {
  opacity: 1;
}

.sp-bento-sheen {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    220px circle at var(--sp-mx) var(--sp-my),
    rgba(255, 255, 255, 0.34) 0%,
    rgba(255, 255, 255, 0.06) 44%,
    transparent 70%
  );
  transition: opacity var(--duration-normal) var(--ease-standard);
}

:global(.dark) .sp-bento-sheen {
  background: radial-gradient(
    240px circle at var(--sp-mx) var(--sp-my),
    rgba(255, 255, 255, 0.16) 0%,
    rgba(255, 255, 255, 0.03) 44%,
    transparent 70%
  );
}

.sp-bento-card--hovered .sp-bento-sheen {
  opacity: 1;
}

.sp-bento-header,
.sp-bento-body,
.sp-bento-footer {
  position: relative;
  z-index: 2;
}

.sp-bento-body {
  flex: 1 1 auto;
}

.sp-bento-header {
  margin-bottom: 0.75rem;
}

.sp-bento-footer {
  margin-top: 0.875rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--sp-hairline);
}

/* Lite Performance Mode: crisp Porcelain / Obsidian matte, zero blur, zero tilt/spotlight */
.sp-bento-card--lite,
:global(html[data-ui-effects='lite']) .sp-bento-card,
:global(html.ui-lite-mode) .sp-bento-card {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background: var(--lite-surface);
  border-color: var(--lite-border);
  box-shadow: var(--shadow-resting);
  transition: border-color var(--duration-fast) var(--ease-standard);
}

.sp-bento-card--lite:hover,
:global(html[data-ui-effects='lite']) .sp-bento-card:hover,
:global(html.ui-lite-mode) .sp-bento-card:hover {
  transform: none;
  box-shadow: var(--shadow-raised);
}

.sp-bento-card--lite .sp-bento-spotlight,
.sp-bento-card--lite .sp-bento-sheen,
:global(html[data-ui-effects='lite']) .sp-bento-spotlight,
:global(html[data-ui-effects='lite']) .sp-bento-sheen,
:global(html.ui-lite-mode) .sp-bento-spotlight,
:global(html.ui-lite-mode) .sp-bento-sheen {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .sp-bento-card,
  .sp-bento-spotlight,
  .sp-bento-sheen {
    transition: none;
  }

  .sp-bento-card:hover,
  .sp-bento-card--tilt.sp-bento-card--hovered {
    transform: none;
  }

  .sp-bento-spotlight,
  .sp-bento-sheen {
    display: none;
  }
}

@media (forced-colors: active) {
  .sp-bento-card {
    background: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
    box-shadow: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .sp-bento-spotlight,
  .sp-bento-sheen {
    display: none;
  }
}
</style>
