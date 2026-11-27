import { ref } from 'vue'
import { supportsBackdropSvgFilter } from '../utils/liquidGlass'

const STORAGE_KEY = 'sub2api_ui_lite_mode'

function readSavedLiteMode(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return false
  }
  return localStorage.getItem(STORAGE_KEY) === '1'
}

const liteMode = ref<boolean>(readSavedLiteMode())

export function applyLiteMode(enabled: boolean, withInstantSwitch = false) {
  liteMode.value = enabled

  if (typeof document !== 'undefined') {
    const html = document.documentElement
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

    if (withInstantSwitch && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      void html.offsetWidth
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          html.classList.remove('theme-switching')
        })
      })
    }
  }

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0')
  }
}

export function initPerformanceMode() {
  applyLiteMode(readSavedLiteMode(), false)
}

export function usePerformanceMode() {
  function setLiteMode(enabled: boolean) {
    applyLiteMode(enabled, true)
  }

  function toggleLiteMode() {
    applyLiteMode(!liteMode.value, true)
  }

  return {
    liteMode,
    setLiteMode,
    toggleLiteMode
  }
}
