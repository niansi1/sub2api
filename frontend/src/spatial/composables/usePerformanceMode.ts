import { ref } from 'vue'
import { supportsBackdropSvgFilter } from '../utils/liquidGlass'

const STORAGE_KEY = 'sub2api_ui_lite_mode'

function readSavedLiteMode(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return false
  }
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const liteMode = ref<boolean>(readSavedLiteMode())

let raf1 = 0
let raf2 = 0

function cancelPendingSwitchGuard(): void {
  if (typeof window === 'undefined' || typeof window.cancelAnimationFrame !== 'function') {
    raf1 = 0
    raf2 = 0
    return
  }
  if (raf1) {
    window.cancelAnimationFrame(raf1)
    raf1 = 0
  }
  if (raf2) {
    window.cancelAnimationFrame(raf2)
    raf2 = 0
  }
}

export function applyLiteMode(enabled: boolean, withInstantSwitch = false): void {
  liteMode.value = enabled

  if (typeof document !== 'undefined') {
    const html = document.documentElement
    cancelPendingSwitchGuard()

    if (withInstantSwitch) {
      html.classList.add('theme-switching')
    }
    html.dataset.uiEffects = enabled ? 'lite' : 'full'
    html.classList.toggle('ui-lite-mode', enabled)

    if (enabled) {
      html.classList.remove('liquid-glass-refract')
    } else if (supportsBackdropSvgFilter()) {
      html.classList.add('liquid-glass-refract')
    }

    if (withInstantSwitch) {
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        void html.offsetWidth
        raf1 = window.requestAnimationFrame(() => {
          raf1 = 0
          raf2 = window.requestAnimationFrame(() => {
            raf2 = 0
            html.classList.remove('theme-switching')
          })
        })
      } else {
        html.classList.remove('theme-switching')
      }
    }
  }

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0')
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export function initPerformanceMode(): void {
  applyLiteMode(readSavedLiteMode(), false)
}

export function usePerformanceMode() {
  function setLiteMode(enabled: boolean): void {
    applyLiteMode(enabled, true)
  }

  function toggleLiteMode(): void {
    applyLiteMode(!liteMode.value, true)
  }

  return {
    liteMode,
    setLiteMode,
    toggleLiteMode
  }
}
