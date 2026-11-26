<template>
  <component
    :is="as"
    ref="rootRef"
    class="lg-surface"
    :class="[
      `lg-surface-${variant}`,
      tone !== 'default' && `lg-tone-${tone}`,
      interactive && 'lg-surface-interactive',
      elastic && 'lg-surface-elastic',
      hovering && 'lg-is-hovered'
    ]"
    :style="specularStyle"
    @pointermove="handlePointerMove"
    @pointerenter="hovering = true"
    @pointerleave="handlePointerLeave"
  >
    <!-- Curved optical dome highlight + Fresnel chromatic rim + cursor caustic -->
    <span class="lg-lens-glint" aria-hidden="true"></span>
    <span class="lg-specular-rim" aria-hidden="true"></span>
    <span v-if="interactive" class="lg-caustic-sheen" aria-hidden="true"></span>
    <div class="relative z-10">
      <slot />
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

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

const rootRef = ref<HTMLElement | null>(null)
const hovering = ref(false)
const mx = ref(50)
const my = ref(18)
const rimAngle = ref(135)

const specularStyle = computed(() => ({
  '--lg-mx': `${mx.value.toFixed(1)}%`,
  '--lg-my': `${my.value.toFixed(1)}%`,
  '--lg-local-angle': `${rimAngle.value.toFixed(1)}deg`
}))

function handlePointerMove(e: PointerEvent) {
  if (!props.interactive || !rootRef.value) return
  const rect = rootRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const rx = (e.clientX - rect.left) / rect.width
  const ry = (e.clientY - rect.top) / rect.height
  mx.value = Math.max(0, Math.min(100, rx * 100))
  my.value = Math.max(0, Math.min(100, ry * 100))
  const angleRad = Math.atan2(ry - 0.5, rx - 0.5)
  rimAngle.value = ((angleRad * 180) / Math.PI + 225) % 360
}

function handlePointerLeave() {
  hovering.value = false
  mx.value = 50
  my.value = 18
  rimAngle.value = 135
}
</script>
