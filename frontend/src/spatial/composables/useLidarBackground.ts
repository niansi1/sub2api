import { ref } from 'vue'

const STORAGE_KEY = 'sub2api_lidar_bg'

function readInitial(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return true
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw !== '0'
}

const lidarBgEnabled = ref<boolean>(readInitial())

export function useLidarBackground() {
  function setLidarBg(enabled: boolean) {
    lidarBgEnabled.value = enabled
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0')
    }
  }

  function toggleLidarBg() {
    setLidarBg(!lidarBgEnabled.value)
  }

  return {
    lidarBgEnabled,
    setLidarBg,
    toggleLidarBg
  }
}
