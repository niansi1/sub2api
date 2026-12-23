import { createApp } from 'vue'
import './styles/theme-palettes.css'
import './styles/liquid-glass.css'
import './styles/cockpit-system.css'
import LiquidGlassDefs from './components/LiquidGlassDefs.vue'
import { initColorMode } from './composables/useColorMode'
import { initColorTheme } from './composables/useColorTheme'
import { initGlassMaterial } from './composables/useGlassMaterial'
import { initLayoutMode } from './composables/useLayoutMode'
import { initPerformanceMode } from './composables/usePerformanceMode'

// Apply optical tokens & color mode synchronously before first paint (zero FOUC)
initColorMode()
initColorTheme()
initGlassMaterial()
initLayoutMode()
initPerformanceMode()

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

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountOpticalDefs, { once: true })
  } else {
    mountOpticalDefs()
  }
}
