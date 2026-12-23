import { ref } from 'vue'

export type ColorThemeId = 'glacier' | 'astral' | 'magma' | 'prism'

export interface ColorThemeOption {
  id: ColorThemeId
  labelKey: string
  swatchClass: string
  ringClass: string
  /** 3 optical accent swatches for OCULI-style multi-bar palette chips */
  swatches: readonly [string, string, string]
}

export const COLOR_THEME_OPTIONS: ColorThemeOption[] = [
  {
    id: 'glacier',
    labelKey: 'themes.glacier',
    swatchClass: 'bg-gradient-to-br from-sky-300 via-blue-500 to-cyan-400',
    ringClass: 'ring-sky-400/80',
    swatches: ['#38bdf8', '#3b82f6', '#2dd4bf']
  },
  {
    id: 'astral',
    labelKey: 'themes.astral',
    swatchClass: 'bg-gradient-to-br from-indigo-300 via-violet-500 to-fuchsia-400',
    ringClass: 'ring-indigo-400/80',
    swatches: ['#818cf8', '#c084fc', '#f472b6']
  },
  {
    id: 'magma',
    labelKey: 'themes.magma',
    swatchClass: 'bg-gradient-to-br from-amber-300 via-orange-400 to-rose-400',
    ringClass: 'ring-amber-400/80',
    swatches: ['#fb923c', '#f472b6', '#fbbf24']
  },
  {
    id: 'prism',
    labelKey: 'themes.prism',
    swatchClass: 'bg-gradient-to-br from-emerald-300 via-teal-400 to-sky-500',
    ringClass: 'ring-emerald-400/80',
    swatches: ['#34d399', '#38bdf8', '#a78bfa']
  }
]

const STORAGE_KEY = 'sub2api_color_theme'
const DEFAULT_THEME: ColorThemeId = 'glacier'
const VALID_THEMES = new Set<ColorThemeId>(['glacier', 'astral', 'magma', 'prism'])

function readSavedTheme(): ColorThemeId {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return DEFAULT_THEME
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as ColorThemeId | null
    return saved && VALID_THEMES.has(saved) ? saved : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

const currentTheme = ref<ColorThemeId>(readSavedTheme())

export function applyColorTheme(theme: ColorThemeId): void {
  const safeTheme = VALID_THEMES.has(theme) ? theme : DEFAULT_THEME
  currentTheme.value = safeTheme
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.colorTheme = safeTheme
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, safeTheme)
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export function initColorTheme(): void {
  applyColorTheme(readSavedTheme())
}

export function useColorTheme() {
  return {
    colorTheme: currentTheme,
    colorThemeOptions: COLOR_THEME_OPTIONS,
    setColorTheme: applyColorTheme
  }
}
