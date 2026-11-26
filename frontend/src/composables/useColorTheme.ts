import { ref } from 'vue'

export type ColorThemeId = 'astral' | 'magma' | 'glacier'

export interface ColorThemeOption {
  id: ColorThemeId
  labelKey: string
  swatchClass: string
  ringClass: string
}

export const COLOR_THEME_OPTIONS: ColorThemeOption[] = [
  {
    id: 'astral',
    labelKey: 'home.lidar.themes.astral',
    swatchClass: 'bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500',
    ringClass: 'ring-indigo-400/70'
  },
  {
    id: 'magma',
    labelKey: 'home.lidar.themes.magma',
    swatchClass: 'bg-gradient-to-br from-amber-300 via-orange-500 to-rose-500',
    ringClass: 'ring-amber-400/70'
  },
  {
    id: 'glacier',
    labelKey: 'home.lidar.themes.glacier',
    swatchClass: 'bg-gradient-to-br from-sky-300 via-blue-500 to-cyan-400',
    ringClass: 'ring-sky-400/70'
  }
]

const STORAGE_KEY = 'sub2api_color_theme'
const VALID_THEMES = new Set<ColorThemeId>(['astral', 'magma', 'glacier'])

function readSavedTheme(): ColorThemeId {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'astral'
  }
  const saved = localStorage.getItem(STORAGE_KEY) as ColorThemeId | null
  return saved && VALID_THEMES.has(saved) ? saved : 'astral'
}

const currentTheme = ref<ColorThemeId>(readSavedTheme())

export function applyColorTheme(theme: ColorThemeId) {
  currentTheme.value = theme
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.colorTheme = theme
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, theme)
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
