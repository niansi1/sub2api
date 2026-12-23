<template>
  <div
    v-if="shouldRenderRoot"
    class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    data-testid="spatial-stage-backdrop"
    aria-hidden="true"
  >
    <div v-if="showGrid" class="spatial-dot-grid absolute inset-0"></div>
    <div v-if="renderAura" class="absolute inset-0" data-testid="spatial-stage-aura">
      <div
        v-for="(orb, index) in orbSpecs"
        :key="index"
        :class="orb.className"
        :style="orb.delay ? { animationDelay: orb.delay } : undefined"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePerformanceMode } from '../composables/usePerformanceMode'
import { useLidarBackground } from '../composables/useLidarBackground'

export type SpatialStageBackdropVariant = 'app' | 'auth' | 'home' | 'compact'

export interface SpatialStageBackdropProps {
  /** Layout preset tuning orb geometry & positions (default: `'app'`). */
  variant?: SpatialStageBackdropVariant
  /** Render the zero-blur CSS dot-matrix layer (default: `true`). */
  showGrid?: boolean
  /** Render optical aurora light wells when not in Lite Mode (default: `true`). */
  showAura?: boolean
  /** Honor the user's ambient backdrop toggle from `useLidarBackground()` (default: `true`). */
  respectPreference?: boolean
  /** Completely unmount the backdrop host (including dot-grid) in Lite Mode (default: `false`). */
  unmountInLite?: boolean
}

interface OrbSpec {
  className: string
  delay?: string
}

const props = withDefaults(defineProps<SpatialStageBackdropProps>(), {
  variant: 'app',
  showGrid: true,
  showAura: true,
  respectPreference: true,
  unmountInLite: false
})

const { liteMode } = usePerformanceMode()
const { lidarBgEnabled } = useLidarBackground()

const ORB_PRESETS: Record<SpatialStageBackdropVariant, readonly OrbSpec[]> = {
  app: [
    {
      className:
        'lg-aurora-orb lg-orb-1 absolute -left-28 -top-28 h-[36rem] w-[36rem] rounded-full blur-[120px] transition-colors duration-500'
    },
    {
      className:
        'lg-aurora-orb lg-orb-2 absolute -bottom-28 -right-12 h-[38rem] w-[38rem] rounded-full blur-[130px] transition-colors duration-500',
      delay: '-6s'
    },
    {
      className:
        'lg-aurora-orb lg-orb-3 absolute right-1/4 top-1/3 h-[28rem] w-[28rem] rounded-full opacity-60 blur-[135px] transition-colors duration-500',
      delay: '-11s'
    }
  ],
  auth: [
    {
      className:
        'lg-aurora-orb lg-orb-1 absolute -left-24 -top-24 h-[34rem] w-[34rem] rounded-full blur-[120px] transition-colors duration-500'
    },
    {
      className:
        'lg-aurora-orb lg-orb-2 absolute -bottom-24 -right-16 h-[36rem] w-[36rem] rounded-full blur-[130px] transition-colors duration-500',
      delay: '-6s'
    },
    {
      className:
        'lg-aurora-orb lg-orb-3 absolute left-1/3 top-1/3 h-[26rem] w-[26rem] rounded-full opacity-65 blur-[135px] transition-colors duration-500',
      delay: '-11s'
    }
  ],
  home: [
    {
      className:
        'lg-aurora-orb lg-orb-1 absolute -left-24 -top-28 h-[36rem] w-[36rem] rounded-full blur-[120px] transition-colors duration-500'
    },
    {
      className:
        'lg-aurora-orb lg-orb-2 absolute -bottom-24 -right-20 h-[38rem] w-[38rem] rounded-full blur-[130px] transition-colors duration-500',
      delay: '-6s'
    },
    {
      className:
        'lg-aurora-orb lg-orb-3 absolute left-1/3 top-1/3 h-[28rem] w-[28rem] rounded-full opacity-65 blur-[135px] transition-colors duration-500',
      delay: '-11s'
    }
  ],
  compact: [
    {
      className:
        'lg-aurora-orb lg-orb-1 absolute -left-24 -top-24 h-[30rem] w-[30rem] rounded-full blur-[120px] transition-colors duration-500'
    },
    {
      className:
        'lg-aurora-orb lg-orb-2 absolute -bottom-24 -right-16 h-[32rem] w-[32rem] rounded-full blur-[130px] transition-colors duration-500',
      delay: '-6s'
    }
  ]
}

const renderAura = computed(
  () =>
    !liteMode.value &&
    props.showAura &&
    (!props.respectPreference || lidarBgEnabled.value)
)

const shouldRenderRoot = computed(() => {
  if (liteMode.value && props.unmountInLite) return false
  return props.showGrid || renderAura.value
})

const orbSpecs = computed(() => ORB_PRESETS[props.variant] ?? ORB_PRESETS.app)
</script>
