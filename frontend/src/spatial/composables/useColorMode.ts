import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type ColorMode = 'light' | 'dark'

export interface SetColorModeOptions {
  /** Apply 2-rAF `.theme-switching` transition guard for zero-flash switches (default: true). */
  instant?: boolean
  /** Persist `'dark' | 'light'` to `localStorage['theme']` (default: true). */
  persist?: boolean
}

export interface UseColorModeReturn {
  isDark: Ref<boolean>
  colorMode: ComputedRef<ColorMode>
  setDark: (dark: boolean, options?: SetColorModeOptions) => void
  setColorMode: (mode: ColorMode, options?: SetColorModeOptions) => void
  toggleColorMode: () => boolean
  syncFromDom: () => boolean
}

const STORAGE_KEY = 'theme'

const isDark = ref<boolean>(readDomDark())
const colorMode = computed<ColorMode>(() => (isDark.value ? 'dark' : 'light'))

let sharedObserver: MutationObserver | null = null
let raf1 = 0
let raf2 = 0

function readDomDark(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

function readStoredTheme(): ColorMode | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'dark' || saved === 'light' ? saved : null
  } catch {
    return null
  }
}

function writeStoredTheme(mode: ColorMode): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // Ignore storage quota or restricted-context failures
  }
}

function prefersSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function cancelTransitionGuard(): void {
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

function ensureObserver(): void {
  if (sharedObserver || typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return
  }
  sharedObserver = new MutationObserver(() => {
    const domDark = document.documentElement.classList.contains('dark')
    if (isDark.value !== domDark) {
      isDark.value = domDark
    }
  })
  sharedObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  })
}

export function syncColorModeFromDom(): boolean {
  const domDark = readDomDark()
  isDark.value = domDark
  return domDark
}

export function setDark(dark: boolean, options: SetColorModeOptions = {}): void {
  const { instant = true, persist = true } = options
  isDark.value = dark

  if (typeof document !== 'undefined') {
    const html = document.documentElement
    ensureObserver()
    cancelTransitionGuard()

    if (instant) {
      html.classList.add('theme-switching')
    }

    html.classList.toggle('dark', dark)

    if (instant) {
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

  if (persist) {
    writeStoredTheme(dark ? 'dark' : 'light')
  }
}

export function setColorMode(mode: ColorMode, options?: SetColorModeOptions): void {
  setDark(mode === 'dark', options)
}

export function toggleColorMode(): boolean {
  const next = !isDark.value
  setDark(next, { instant: true, persist: true })
  return next
}

/**
 * Synchronously resolves initial color mode (`localStorage['theme']` -> existing `html.dark` ->
 * `prefers-color-scheme`), applies `html.dark` without transition flash, and attaches the shared
 * `MutationObserver`. Safe to invoke multiple times or in SSR.
 */
export function initColorMode(): boolean {
  const saved = readStoredTheme()
  const resolved =
    saved !== null ? saved === 'dark' : readDomDark() || prefersSystemDark()

  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', resolved)
    ensureObserver()
  }
  isDark.value = resolved
  return resolved
}

export function disposeColorModeObserver(): void {
  cancelTransitionGuard()
  if (sharedObserver) {
    sharedObserver.disconnect()
    sharedObserver = null
  }
}

export function useColorMode(): UseColorModeReturn {
  ensureObserver()
  syncColorModeFromDom()

  return {
    isDark,
    colorMode,
    setDark,
    setColorMode,
    toggleColorMode,
    syncFromDom: syncColorModeFromDom
  }
}
