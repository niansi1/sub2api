import { ref } from 'vue'

const STORAGE_KEY = 'sub2api_lidar_bg_enabled'

function loadInitial(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return true
  }
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === null ? true : saved !== 'false'
}

const lidarBgEnabled = ref<boolean>(loadInitial())

export function useLidarBackground() {
  function toggleLidarBg() {
    lidarBgEnabled.value = !lidarBgEnabled.value
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, String(lidarBgEnabled.value))
    }
  }

  return {
    lidarBgEnabled,
    toggleLidarBg
  }
}
