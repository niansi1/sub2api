<template>
  <Teleport to="body">
    <section
      class="sp-toast-viewport pointer-events-none fixed inset-x-3 z-[9999] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-5 sm:w-[372px]"
      :class="{ 'sp-toast-viewport--lite': liteMode }"
      style="bottom: calc(1rem + env(safe-area-inset-bottom, 0px))"
      role="region"
      aria-live="polite"
      aria-relevant="additions text"
      :aria-label="sst('toast.viewportLabel')"
      data-testid="spatial-toast-viewport"
    >
      <!-- Compact queue indicator when more than 3 toasts are active -->
      <div
        v-if="overflowCount > 0"
        class="sp-toast-queue-pill sp-tabular pointer-events-auto"
        data-testid="spatial-toast-overflow"
      >
        <span class="sp-toast-queue-dot" aria-hidden="true"></span>
        <span>{{ sst('toast.moreQueued', { count: overflowCount }) }}</span>
      </div>

      <TransitionGroup
        :name="liteMode ? 'sp-toast-lite' : 'sp-toast'"
        tag="div"
        class="flex w-full flex-col gap-2.5"
      >
        <div
          v-for="toast in visibleToasts"
          :key="toast.id"
          class="sp-toast-item pointer-events-auto w-full"
          :data-tone="toastTone(toast.type)"
          :role="toast.type === 'error' || toast.type === 'warning' ? 'alert' : 'status'"
          data-testid="spatial-toast-card"
        >
          <LiquidGlassSurface
            variant="sheet"
            tone="popover"
            :interactive="false"
            class="sp-toast-surface lg-popover-glass"
          >
            <div class="sp-toast-rail" aria-hidden="true"></div>

            <div class="flex items-start gap-3 px-4 py-3.5 pl-5">
              <!-- Semantic inline SVG icon -->
              <span class="sp-toast-icon" aria-hidden="true">
                <!-- Success -->
                <svg
                  v-if="toast.type === 'success'"
                  class="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5.5 10.5l3 3 6-6.5" />
                </svg>

                <!-- Error -->
                <svg
                  v-else-if="toast.type === 'error'"
                  class="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M6.25 6.25l7.5 7.5M13.75 6.25l-7.5 7.5" />
                </svg>

                <!-- Warning -->
                <svg
                  v-else-if="toast.type === 'warning'"
                  class="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M10 3.75L16.75 15.5H3.25L10 3.75z" />
                  <path d="M10 8.25v3.25" />
                  <circle cx="10" cy="13.5" r="0.6" fill="currentColor" stroke="none" />
                </svg>

                <!-- Info -->
                <svg
                  v-else
                  class="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="10" cy="10" r="6.75" />
                  <path d="M10 9.25v4" />
                  <circle cx="10" cy="6.75" r="0.65" fill="currentColor" stroke="none" />
                </svg>
              </span>

              <!-- Body -->
              <div class="min-w-0 flex-1 pt-0.5">
                <p
                  v-if="toast.title"
                  class="text-[13px] font-semibold leading-snug text-slate-900 dark:text-white"
                >
                  {{ toast.title }}
                </p>
                <p
                  class="break-words text-[13px] leading-relaxed"
                  :class="
                    toast.title
                      ? 'mt-0.5 text-slate-600 dark:text-dark-200'
                      : 'font-medium text-slate-900 dark:text-white'
                  "
                >
                  {{ toast.message }}
                </p>
              </div>

              <!-- Dismiss -->
              <button
                type="button"
                class="sp-toast-close sp-focus-ring"
                :aria-label="sst('toast.close')"
                @click="removeToast(toast.id)"
              >
                <svg
                  class="h-3.5 w-3.5"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                >
                  <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                </svg>
              </button>
            </div>

            <!-- Auto-dismiss duration bar -->
            <div v-if="toast.duration" class="sp-toast-progress-track" aria-hidden="true">
              <div
                class="sp-toast-progress-fill"
                :style="{ animationDuration: `${toast.duration}ms` }"
              ></div>
            </div>
          </LiquidGlassSurface>
        </div>
      </TransitionGroup>
    </section>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import type { ToastType } from '@/types'
import LiquidGlassSurface from '../../../components/LiquidGlassSurface.vue'
import { usePerformanceMode } from '../../../composables/usePerformanceMode'
import { useShellLocales } from '../../../locales/slices/shell'

const MAX_VISIBLE_TOASTS = 3

const appStore = useAppStore()
const { liteMode } = usePerformanceMode()
const { sst } = useShellLocales()

const visibleToasts = computed(() => appStore.toasts.slice(-MAX_VISIBLE_TOASTS))
const overflowCount = computed(() => Math.max(0, appStore.toasts.length - MAX_VISIBLE_TOASTS))

function toastTone(type: ToastType | string): 'ok' | 'err' | 'warn' | 'info' {
  switch (type) {
    case 'success':
      return 'ok'
    case 'error':
      return 'err'
    case 'warning':
      return 'warn'
    case 'info':
    default:
      return 'info'
  }
}

function removeToast(id: string): void {
  appStore.hideToast(id)
}
</script>

<style scoped>
.sp-toast-item {
  --toast-tone-rgb: var(--tone-info-rgb);
  --toast-tone-fg: var(--tone-info-fg);
}

.sp-toast-item[data-tone='ok'] {
  --toast-tone-rgb: var(--tone-ok-rgb);
  --toast-tone-fg: var(--tone-ok-fg);
}

.sp-toast-item[data-tone='err'] {
  --toast-tone-rgb: var(--tone-err-rgb);
  --toast-tone-fg: var(--tone-err-fg);
}

.sp-toast-item[data-tone='warn'] {
  --toast-tone-rgb: var(--tone-warn-rgb);
  --toast-tone-fg: var(--tone-warn-fg);
}

.sp-toast-item[data-tone='info'] {
  --toast-tone-rgb: var(--tone-info-rgb);
  --toast-tone-fg: var(--tone-info-fg);
}

.sp-toast-surface {
  border-radius: var(--radius-panel);
  overflow: hidden;
}

.sp-toast-rail {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: rgb(var(--toast-tone-rgb));
  opacity: 0.92;
  pointer-events: none;
}

.sp-toast-icon {
  display: inline-flex;
  height: 1.75rem;
  width: 1.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-control);
  color: var(--toast-tone-fg);
  background: rgb(var(--toast-tone-rgb) / 0.14);
  border: 1px solid rgb(var(--toast-tone-rgb) / 0.24);
}

.sp-toast-close {
  display: inline-flex;
  height: 1.65rem;
  width: 1.65rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  margin: -0.15rem -0.25rem 0 0;
  border-radius: var(--radius-pill);
  color: rgb(100 116 139);
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard);
}

.sp-toast-close:hover {
  background: rgba(15, 23, 42, 0.07);
  color: rgb(15 23 42);
}

.sp-toast-progress-track {
  height: 2px;
  width: 100%;
  background: rgb(var(--toast-tone-rgb) / 0.14);
  overflow: hidden;
}

.sp-toast-progress-fill {
  height: 100%;
  width: 100%;
  transform-origin: left center;
  background: rgb(var(--toast-tone-rgb) / 0.85);
  animation-name: sp-toast-shrink;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.sp-toast-item:hover .sp-toast-progress-fill {
  animation-play-state: paused;
}

@keyframes sp-toast-shrink {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

.sp-toast-queue-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-pill);
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 10.5px;
  font-weight: 600;
  color: rgb(51 65 85);
  background: var(--sp-popover-fill);
  border: 1px solid var(--sp-popover-border);
  box-shadow: var(--shadow-raised);
  -webkit-backdrop-filter: var(--lg-filter-chrome);
  backdrop-filter: var(--lg-filter-chrome);
}

.sp-toast-queue-dot {
  width: 0.38rem;
  height: 0.38rem;
  border-radius: var(--radius-pill);
  background: rgb(var(--lg-accent-rgb));
}

/* Stacked spring entrance & collapse transitions */
.sp-toast-enter-active {
  transition:
    opacity var(--duration-normal) var(--ease-enter),
    transform var(--duration-spring) var(--ease-spring);
}

.sp-toast-leave-active {
  transition:
    opacity var(--duration-fast) var(--ease-exit),
    transform var(--duration-normal) var(--ease-exit);
}

.sp-toast-move {
  transition: transform var(--duration-normal) var(--ease-enter);
}

.sp-toast-enter-from {
  opacity: 0;
  transform: translate3d(0, 14px, 0) scale(0.95);
}

.sp-toast-leave-to {
  opacity: 0;
  transform: translate3d(20px, 0, 0) scale(0.96);
}

/* Lite mode: crisp matte fade, zero blur */
.sp-toast-viewport--lite .sp-toast-queue-pill {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background: var(--lite-surface-raised);
  border-color: var(--lite-border-strong);
  box-shadow: var(--shadow-resting);
}

.sp-toast-lite-enter-active,
.sp-toast-lite-leave-active {
  transition: opacity var(--duration-instant) var(--ease-standard);
}

.sp-toast-lite-enter-from,
.sp-toast-lite-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sp-toast-enter-active,
  .sp-toast-leave-active,
  .sp-toast-move {
    transition: opacity var(--duration-instant) linear;
  }

  .sp-toast-enter-from,
  .sp-toast-leave-to {
    transform: none;
  }
}

@media (forced-colors: active) {
  .sp-toast-surface,
  .sp-toast-queue-pill {
    background: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
    box-shadow: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .sp-toast-rail,
  .sp-toast-progress-fill {
    background: Highlight;
    forced-color-adjust: none;
  }
}
</style>

<style>
html.dark .sp-toast-close {
  color: rgb(var(--color-dark-300));
}

html.dark .sp-toast-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

html.dark .sp-toast-queue-pill {
  color: rgb(var(--color-dark-100));
}

html[data-ui-effects='lite'] .sp-toast-queue-pill,
html.ui-lite-mode .sp-toast-queue-pill {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background: var(--lite-surface-raised);
  border-color: var(--lite-border-strong);
  box-shadow: var(--shadow-resting);
}
</style>
