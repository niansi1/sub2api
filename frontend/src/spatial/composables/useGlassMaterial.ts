import { ref } from 'vue'
import { supportsBackdropSvgFilter } from '../utils/liquidGlass'

export type GlassMaterialMode = 'clear' | 'regular' | 'prism'

export interface GlassMaterialOption {
  id: GlassMaterialMode
  labelKey: string
  descKey: string
}

export const GLASS_MATERIAL_OPTIONS: GlassMaterialOption[] = [
  { id: 'clear', labelKey: 'glass.modes.clear', descKey: 'glass.modes.clearDesc' },
  { id: 'regular', labelKey: 'glass.modes.regular', descKey: 'glass.modes.regularDesc' },
  { id: 'prism', labelKey: 'glass.modes.prism', descKey: 'glass.modes.prismDesc' }
]

const STORAGE_KEY = 'sub2api_glass_material'
const VALID_MODES = new Set<GlassMaterialMode>(['clear', 'regular', 'prism'])

function readSavedMaterial(): GlassMaterialMode {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'clear'
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as GlassMaterialMode | null
    return saved && VALID_MODES.has(saved) ? saved : 'clear'
  } catch {
    return 'clear'
  }
}

const currentMaterial = ref<GlassMaterialMode>(readSavedMaterial())
const refractionSupported = ref<boolean>(false)

export function applyGlassMaterial(mode: GlassMaterialMode): void {
  const safeMode = VALID_MODES.has(mode) ? mode : 'clear'
  currentMaterial.value = safeMode
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.glassMaterial = safeMode
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, safeMode)
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export function initGlassMaterial(): void {
  refractionSupported.value = supportsBackdropSvgFilter()
  applyGlassMaterial(readSavedMaterial())
}

export function useGlassMaterial() {
  return {
    glassMaterial: currentMaterial,
    glassMaterialOptions: GLASS_MATERIAL_OPTIONS,
    refractionSupported,
    setGlassMaterial: applyGlassMaterial
  }
}
