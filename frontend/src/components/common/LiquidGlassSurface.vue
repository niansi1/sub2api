<template>
  <component
    :is="as"
    ref="rootRef"
    class="lg-surface"
    :class="[
      `lg-surface-${variant}`,
      interactive && 'lg-surface-interactive',
      hovering && 'lg-is-hovered'
    ]"
    :style="specularStyle"
    @pointermove="handlePointerMove"
    @pointerenter="hovering = true"
    @pointerleave="handlePointerLeave"
  >
    <!-- Curved optical top-edge highlight + chromatic rim overlay -->
    <span class="lg-specular-rim" aria-hidden="true"></span>
    <span v-if="interactive" class="lg-caustic-sheen" aria-hidden="true"></span>
    <div class="relative z-10">
      <slot />
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

export type LiquidGlassVariant = 'pill' | 'card' | 'sheet'

const props = withDefaults(
  defineProps<{
    as?: string
    variant?: LiquidGlassVariant
    interactive?: boolean
  }>(),
  {
    as: 'div',
    variant: 'card',
    interactive: true
  }
)

const rootRef = ref<HTMLElement | null>(null)
const hovering = ref(false)
const mx = ref(50)
const my = ref(20)

const specularStyle = computed(() => ({
  '--lg-mx': `${mx.value.toFixed(1)}%`,
  '--lg-my': `${my.value.toFixed(1)}%`
}))

function handlePointerMove(e: PointerEvent) {
  if (!props.interactive || !rootRef.value) return
  const rect = rootRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  mx.value = ((e.clientX - rect.left) / rect.width) * 100
  my.value = ((e.clientY - rect.top) / rect.height) * 100
}

function handlePointerLeave() {
  hovering.value = false
  mx.value = 50
  my.value = 20
}
</script>
