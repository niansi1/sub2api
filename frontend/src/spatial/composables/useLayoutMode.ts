import { ref } from 'vue'

export type ConsoleLayoutMode = 'island' | 'sidebar'

const STORAGE_KEY = 'sub2api_layout_mode'
const DOCK_STORAGE_KEY = 'sub2api_spatial_dock'

function readSavedMode(): ConsoleLayoutMode {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'island'
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'sidebar' ? 'sidebar' : 'island'
  } catch {
    return 'island'
  }
}

function readSavedDock(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return true
  }
  try {
    return localStorage.getItem(DOCK_STORAGE_KEY) !== '0'
  } catch {
    return true
  }
}

const layoutMode = ref<ConsoleLayoutMode>(readSavedMode())
const dockVisible = ref<boolean>(readSavedDock())

export function applyLayoutMode(mode: ConsoleLayoutMode): void {
  const safeMode: ConsoleLayoutMode = mode === 'sidebar' ? 'sidebar' : 'island'
  layoutMode.value = safeMode
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.layoutMode = safeMode
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, safeMode)
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export function setDockVisible(visible: boolean): void {
  dockVisible.value = visible
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.spatialDock = visible ? 'on' : 'off'
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(DOCK_STORAGE_KEY, visible ? '1' : '0')
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export function initLayoutMode(): void {
  applyLayoutMode(readSavedMode())
  setDockVisible(readSavedDock())
}

export function useLayoutMode() {
  function toggleLayoutMode(): void {
    applyLayoutMode(layoutMode.value === 'island' ? 'sidebar' : 'island')
  }

  function toggleDockVisible(): void {
    setDockVisible(!dockVisible.value)
  }

  return {
    layoutMode,
    dockVisible,
    setLayoutMode: applyLayoutMode,
    toggleLayoutMode,
    setDockVisible,
    toggleDockVisible
  }
}
