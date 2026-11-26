import { ref } from 'vue'

export type ConsoleLayoutMode = 'island' | 'sidebar'

const STORAGE_KEY = 'sub2api_console_layout'

function readSavedLayout(): ConsoleLayoutMode {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'island'
  }
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'sidebar') return 'sidebar'
  // Migrate legacy 'dock' preference to the new Spatial Island layout
  return 'island'
}

const layoutMode = ref<ConsoleLayoutMode>(readSavedLayout())

export function applyLayoutMode(mode: ConsoleLayoutMode) {
  layoutMode.value = mode
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.layoutMode = mode
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, mode)
  }
}

export function initLayoutMode() {
  applyLayoutMode(readSavedLayout())
}

export function useLayoutMode() {
  function toggleLayoutMode() {
    applyLayoutMode(layoutMode.value === 'island' ? 'sidebar' : 'island')
  }

  return {
    layoutMode,
    setLayoutMode: applyLayoutMode,
    toggleLayoutMode
  }
}
