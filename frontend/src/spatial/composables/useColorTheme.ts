import { ref } from 'vue'

export type ColorThemeId = 'astral' | 'glacier' | 'magma' | 'prism'

export interface ColorThemeOption {
  id: ColorThemeId
  labelKey: string
  swatchClass: string
  ringClass: string
}

export const COLOR_THEME_OPTIONS: ColorThemeOption[] = [
  {
    id: 'astral',
    labelKey: 'themes.astral',
    swatchClass: 'bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500',
    ringClass: 'ring-indigo-400/80'
  },
  {
    id: 'glacier',
    labelKey: 'themes.glacier',
    swatchClass: 'bg-gradient-to-br from-sky-300 via-blue-500 to-cyan-400',
    ringClass: 'ring-sky-400/80'
  },
  {
    id: 'magma',
    labelKey: 'themes.magma',
    swatchClass: 'bg-gradient-to-br from-amber-300 via-orange-500 to-rose-500',
    ringClass: 'ring-amber-400/80'
  },
  {
    id: 'prism',
    labelKey: 'themes.prism',
    swatchClass: 'bg-gradient-to-br from-emerald-300 via-cyan-400 to-blue-500',
    ringClass: 'ring-emerald-400/80'
  }
]

const STORAGE_KEY = 'sub2api_color_theme'
const VALID_THEMES = new Set<ColorThemeId>(['astral', 'glacier', 'magma', 'prism'])

function readSavedTheme(): ColorThemeId {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'astral'
  }
  const saved = localStorage.getItem(STORAGE_KEY) as ColorThemeId | null
  return saved && VALID_THEMES.has(saved) ? saved : 'astral'
}

const currentTheme = ref<ColorThemeId>(readSavedTheme())

export function applyColorTheme(theme: ColorThemeId) {
  const safeTheme = VALID_THEMES.has(theme) ? theme : 'astral'
  currentTheme.value = safeTheme
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.colorTheme = safeTheme
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, safeTheme)
  }
}

export function initColorTheme() {
  applyColorTheme(readSavedTheme())
}

export function useColorTheme() {
  return {
    colorTheme: currentTheme,
    colorThemeOptions: COLOR_THEME_OPTIONS,
    setColorTheme: applyColorTheme
  }
}
