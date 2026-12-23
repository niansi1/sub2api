import { computed } from 'vue'
import en from '../en'
import zh from '../zh'
import { translateSpatial, useSpatialI18n, type SpatialLocaleCode } from '../index'

/**
 * Shell locale facade backed by the unified `locales/{en,zh}.ts` dictionaries.
 * Keeps `shellLocales`, `translateShell`, `detectMacPlatform`, and `useShellLocales`
 * available without duplicating copy across files.
 */
export const shellLocales = {
  zh: {
    toast: zh.toast,
    cmd: {
      resultsCount: zh.cmd.resultsCount,
      clearSearch: zh.cmd.clearSearch,
      closeHint: zh.cmd.closeHint,
      shortcutHint: zh.cmd.shortcutHint,
      groupGlass: zh.cmd.groupGlass,
      groupPalettes: zh.cmd.groupPalettes
    },
    nav: {
      megaCloseHint: zh.nav.megaCloseHint,
      userMenuLabel: zh.nav.userMenuLabel,
      languageLabel: zh.nav.languageLabel
    }
  },
  en: {
    toast: en.toast,
    cmd: {
      resultsCount: en.cmd.resultsCount,
      clearSearch: en.cmd.clearSearch,
      closeHint: en.cmd.closeHint,
      shortcutHint: en.cmd.shortcutHint,
      groupGlass: en.cmd.groupGlass,
      groupPalettes: en.cmd.groupPalettes
    },
    nav: {
      megaCloseHint: en.nav.megaCloseHint,
      userMenuLabel: en.nav.userMenuLabel,
      languageLabel: en.nav.languageLabel
    }
  }
} as const

export function translateShell(
  localeCode: SpatialLocaleCode,
  key: string,
  params?: Record<string, string | number>
): string {
  return translateSpatial(localeCode, key, params)
}

export function detectMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = nav.userAgentData?.platform || navigator.platform || navigator.userAgent || ''
  return /mac|iphone|ipad|ipod/i.test(platform)
}

export function useShellLocales() {
  const { spatialLocale, st } = useSpatialI18n()
  const isMac = computed(() => detectMacPlatform())
  const modKeyLabel = computed(() => (isMac.value ? '⌘' : 'Ctrl'))
  const commandShortcutLabel = computed(() => (isMac.value ? '⌘K' : 'Ctrl K'))

  function sst(key: string, params?: Record<string, string | number>): string {
    return st(key, params)
  }

  return {
    spatialLocale,
    st,
    sst,
    isMac,
    modKeyLabel,
    commandShortcutLabel
  }
}
