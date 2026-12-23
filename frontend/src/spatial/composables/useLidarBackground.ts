import { ref } from 'vue'

const STORAGE_KEY = 'sub2api_lidar_bg'

function readInitial(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return true
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw !== '0'
  } catch {
    return true
  }
}

const lidarBgEnabled = ref<boolean>(readInitial())

/**
 * Controls the ambient L0 optical aurora backdrop preference (persisted to localStorage).
 * Kept under the `useLidarBackground` name for backwards compatibility with existing shell consumers.
 */
export function useLidarBackground() {
  function setLidarBg(enabled: boolean): void {
    lidarBgEnabled.value = enabled
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0')
      } catch {
        // Ignore storage access restrictions
      }
    }
  }

  function toggleLidarBg(): void {
    setLidarBg(!lidarBgEnabled.value)
  }

  return {
    lidarBgEnabled,
    setLidarBg,
    toggleLidarBg
  }
}
