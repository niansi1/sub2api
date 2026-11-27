import { ref } from 'vue'

export type ConsoleLayoutMode = 'island' | 'sidebar'

const STORAGE_KEY = 'sub2api_layout_mode'
const DOCK_STORAGE_KEY = 'sub2api_spatial_dock'

function readSavedMode(): ConsoleLayoutMode {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'island'
  }
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'sidebar' ? 'sidebar' : 'island'
}

function readSavedDock(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return true
  }
  return localStorage.getItem(DOCK_STORAGE_KEY) !== '0'
}

const layoutMode = ref<ConsoleLayoutMode>(readSavedMode())
const dockVisible = ref<boolean>(readSavedDock())

export function applyLayoutMode(mode: ConsoleLayoutMode) {
  layoutMode.value = mode
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.layoutMode = mode
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, mode)
  }
}

export function setDockVisible(visible: boolean) {
  dockVisible.value = visible
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.spatialDock = visible ? 'on' : 'off'
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(DOCK_STORAGE_KEY, visible ? '1' : '0')
  }
}

export function initLayoutMode() {
  applyLayoutMode(readSavedMode())
  setDockVisible(readSavedDock())
}

export function useLayoutMode() {
  function toggleLayoutMode() {
    applyLayoutMode(layoutMode.value === 'island' ? 'sidebar' : 'island')
  }

  function toggleDockVisible() {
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
