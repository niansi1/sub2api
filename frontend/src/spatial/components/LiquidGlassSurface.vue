<template>
  <component
    :is="as"
    ref="rootRef"
    class="lg-surface"
    :class="[
      `lg-surface-${variant}`,
      tone !== 'default' && `lg-tone-${tone}`,
      interactive && !liteMode && 'lg-surface-interactive',
      elastic && !liteMode && 'lg-surface-elastic',
      hovering && !liteMode && 'lg-is-hovered'
    ]"
    :style="specularStyle"
    @pointermove="handlePointerMove"
    @pointerenter="handlePointerEnter"
    @pointerleave="handlePointerLeave"
  >
    <!-- Curved optical dome highlight + Fresnel chromatic rim + cursor caustic -->
    <span v-if="!liteMode" class="lg-lens-glint" aria-hidden="true"></span>
    <span v-if="!liteMode" class="lg-specular-rim" aria-hidden="true"></span>
    <span v-if="canTrackPointer" class="lg-caustic-sheen" aria-hidden="true"></span>
    <div class="relative z-10">
      <slot />
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePerformanceMode } from '../composables/usePerformanceMode'

export type LiquidGlassVariant = 'pill' | 'chip' | 'card' | 'sheet'
export type LiquidGlassTone = 'default' | 'clear' | 'elevated' | 'recessed' | 'popover'

const props = withDefaults(
  defineProps<{
    as?: string
    variant?: LiquidGlassVariant
    tone?: LiquidGlassTone
    interactive?: boolean
    elastic?: boolean
  }>(),
  {
    as: 'div',
    variant: 'card',
    tone: 'default',
    interactive: true,
    elastic: false
  }
)

const { liteMode } = usePerformanceMode()
const rootRef = ref<HTMLElement | null>(null)
const hovering = ref(false)
const mx = ref(50)
const my = ref(18)
const rimAngle = ref(135)
const finePointer = ref(true)
const reducedMotion = ref(false)

let rafId = 0
let pendingClientX = 0
let pendingClientY = 0
let fineMq: MediaQueryList | null = null
let motionMq: MediaQueryList | null = null

const canTrackPointer = computed(
  () => props.interactive && !liteMode.value && finePointer.value && !reducedMotion.value
)

const specularStyle = computed(() =>
  liteMode.value
    ? undefined
    : {
        '--lg-mx': `${mx.value.toFixed(1)}%`,
        '--lg-my': `${my.value.toFixed(1)}%`,
        '--lg-local-angle': `${rimAngle.value.toFixed(1)}deg`
      }
)

function cancelPendingFrame(): void {
  if (rafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function resetPointerState(): void {
  cancelPendingFrame()
  hovering.value = false
  mx.value = 50
  my.value = 18
  rimAngle.value = 135
}

function flushPointerUpdate(): void {
  rafId = 0
  if (!rootRef.value || !canTrackPointer.value) return
  const rect = rootRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const rx = (pendingClientX - rect.left) / rect.width
  const ry = (pendingClientY - rect.top) / rect.height
  mx.value = Math.max(0, Math.min(100, rx * 100))
  my.value = Math.max(0, Math.min(100, ry * 100))
  const angleRad = Math.atan2(ry - 0.5, rx - 0.5)
  rimAngle.value = ((angleRad * 180) / Math.PI + 225) % 360
}

function handlePointerEnter(): void {
  if (!canTrackPointer.value) return
  hovering.value = true
}

function handlePointerMove(e: PointerEvent): void {
  if (!canTrackPointer.value || !rootRef.value) return
  pendingClientX = e.clientX
  pendingClientY = e.clientY
  if (rafId) return
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    rafId = window.requestAnimationFrame(flushPointerUpdate)
  } else {
    flushPointerUpdate()
  }
}

function handlePointerLeave(): void {
  resetPointerState()
}

function syncMediaQueries(): void {
  if (fineMq) finePointer.value = fineMq.matches
  if (motionMq) reducedMotion.value = motionMq.matches
  if (!canTrackPointer.value) {
    resetPointerState()
  }
}

watch(liteMode, (isLite) => {
  if (isLite) {
    resetPointerState()
  }
})

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    syncMediaQueries()
    fineMq.addEventListener?.('change', syncMediaQueries)
    motionMq.addEventListener?.('change', syncMediaQueries)
  }
})

onBeforeUnmount(() => {
  cancelPendingFrame()
  fineMq?.removeEventListener?.('change', syncMediaQueries)
  motionMq?.removeEventListener?.('change', syncMediaQueries)
})
</script>
