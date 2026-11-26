import { createApp } from 'vue'
import './styles/theme-palettes.css'
import './styles/liquid-glass.css'
import './styles/cockpit-system.css'
import LiquidGlassDefs from './components/LiquidGlassDefs.vue'
import { initColorTheme } from './composables/useColorTheme'
import { initGlassMaterial } from './composables/useGlassMaterial'
import { initLayoutMode } from './composables/useLayoutMode'

// Apply optical tokens synchronously before first paint (zero FOUC)
initColorTheme()
initGlassMaterial()
initLayoutMode()

const DEFS_HOST_ID = 'spatial-liquid-glass-defs'

function mountOpticalDefs() {
  if (typeof document === 'undefined' || !document.body) return
  if (document.getElementById(DEFS_HOST_ID)) return

  const host = document.createElement('div')
  host.id = DEFS_HOST_ID
  host.setAttribute('aria-hidden', 'true')
  document.body.prepend(host)

  const defsApp = createApp(LiquidGlassDefs)
  defsApp.mount(host)
}

function initAmbientSpecularTracker() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  let rafPending = false
  let lastX = 0.5
  let lastY = 0.2

  window.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      lastX = Math.max(0, Math.min(1, e.clientX / w))
      lastY = Math.max(0, Math.min(1, e.clientY / h))
      if (rafPending) return
      rafPending = true
      window.requestAnimationFrame(() => {
        rafPending = false
        const root = document.documentElement
        root.style.setProperty('--lg-ambient-x', `${(lastX * 100).toFixed(1)}%`)
        root.style.setProperty('--lg-ambient-y', `${(lastY * 100).toFixed(1)}%`)
        // Subtle light-angle shift (115deg -> 155deg) across the viewport
        const angle = 115 + lastX * 40
        root.style.setProperty('--lg-rim-angle', `${angle.toFixed(1)}deg`)
      })
    },
    { passive: true }
  )
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        mountOpticalDefs()
        initAmbientSpecularTracker()
      },
      { once: true }
    )
  } else {
    mountOpticalDefs()
    initAmbientSpecularTracker()
  }
}
