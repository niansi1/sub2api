/**
 * Normalizes a configured gateway base URL into a clean scheme+host(+basePath) root
 * without trailing slashes or trailing protocol suffixes (/v1, /v1beta, /antigravity/v1).
 */
export function normalizeGatewayBaseUrl(configured?: string | null): string {
  const trimmed = (configured || '').trim()
  const fallback =
    typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'https://api.example.com'

  let normalized = (trimmed || fallback).replace(/\/+$/, '')

  // Strip known protocol suffixes once or iteratively (e.g. /antigravity/v1/, /v1/, /v1beta/)
  const suffixPattern = /\/(?:antigravity\/v1beta|antigravity\/v1|antigravity|v1beta|v1)$/i
  while (suffixPattern.test(normalized)) {
    normalized = normalized.replace(suffixPattern, '').replace(/\/+$/, '')
  }

  return normalized || fallback
}

/**
 * Copies text to clipboard using the Async Clipboard API in secure contexts,
 * falling back to a temporary readonly textarea + document.execCommand('copy')
 * on plain HTTP self-hosted deployments. Returns true ONLY when copy succeeds.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false

  const canUseAsyncClipboard =
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.writeText === 'function' &&
    (typeof window === 'undefined' || window.isSecureContext !== false)

  if (canUseAsyncClipboard) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to legacy execCommand fallback
    }
  }

  if (typeof document === 'undefined' || !document.body) {
    return false
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', 'true')
  textarea.style.cssText =
    'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none'
  document.body.appendChild(textarea)

  try {
    textarea.focus({ preventScroll: true })
    textarea.select()
    textarea.setSelectionRange(0, textarea.value.length)
    return typeof document.execCommand === 'function' && document.execCommand('copy') === true
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}
