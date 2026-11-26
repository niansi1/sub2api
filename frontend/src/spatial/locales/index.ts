import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import en from './en'
import zh from './zh'

export const spatialMessages = { en, zh } as const
export type SpatialLocaleCode = keyof typeof spatialMessages

function resolvePath(obj: unknown, key: string): string | undefined {
  let current: unknown = obj
  for (const segment of key.split('.')) {
    if (current === null || typeof current !== 'object' || !(segment in (current as Record<string, unknown>))) {
      return undefined
    }
    current = (current as Record<string, unknown>)[segment]
  }
  return typeof current === 'string' ? current : undefined
}

export function translateSpatial(
  localeCode: string,
  key: string,
  params?: Record<string, string | number>
): string {
  const normalized: SpatialLocaleCode = localeCode.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  const raw =
    resolvePath(spatialMessages[normalized], key) ??
    resolvePath(spatialMessages.en, key) ??
    key

  if (!params) return raw
  return raw.replace(/\{(\w+)\}/g, (_, token: string) =>
    token in params ? String(params[token]) : `{${token}}`
  )
}

/**
 * Isolated i18n helper for Spatial Liquid Glass UI copy.
 * Keeps all custom strings outside upstream `src/i18n/locales/` so upstream merges stay conflict-free,
 * while staying reactively synced with vue-i18n's active locale.
 */
export function useSpatialI18n() {
  let localeRef: { value: string } = { value: 'en' }
  try {
    const i18nCtx = useI18n()
    if (i18nCtx && i18nCtx.locale) {
      localeRef = i18nCtx.locale
    }
  } catch {
    // Graceful fallback in isolated unit tests without vue-i18n plugin installed
    if (typeof document !== 'undefined' && document.documentElement.lang) {
      localeRef = { value: document.documentElement.lang }
    }
  }

  const spatialLocale = computed<SpatialLocaleCode>(() =>
    String(localeRef.value || 'en')
      .toLowerCase()
      .startsWith('zh')
      ? 'zh'
      : 'en'
  )

  function st(key: string, params?: Record<string, string | number>): string {
    return translateSpatial(spatialLocale.value, key, params)
  }

  return {
    spatialLocale,
    st
  }
}
