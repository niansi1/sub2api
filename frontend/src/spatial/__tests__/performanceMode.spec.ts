import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import { applyLiteMode, initPerformanceMode, usePerformanceMode } from '../composables/usePerformanceMode'
import LiquidGlassControlCenter from '../components/LiquidGlassControlCenter.vue'
import SpatialStageBackdrop from '../components/SpatialStageBackdrop.vue'
import SpatialBentoCard from '../components/primitives/SpatialBentoCard.vue'
import SpatialToast from '../overrides/components/common/Toast.vue'

const { toastAppStore } = vi.hoisted(() => ({
  toastAppStore: {
    toasts: [] as Array<{ id: string; type: string; title?: string; message: string; duration?: number }>,
    hideToast: vi.fn()
  }
}))

const reactiveToastStore = reactive(toastAppStore)

vi.mock('@/stores/app', () => ({
  useAppStore: () => reactiveToastStore
}))

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    locale: { value: 'zh' },
    t: (k: string) => k
  })
}))

function mockMatchMedia(matchesMap: Record<string, boolean> = {}) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: Boolean(matchesMap[query]),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }) as unknown as MediaQueryList
  )
}

describe('Lite Performance Mode', () => {
  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = ''
    document.documentElement.removeAttribute('data-ui-effects')
    document.documentElement.classList.remove('ui-lite-mode', 'liquid-glass-refract', 'theme-switching')
    applyLiteMode(false, false)
    reactiveToastStore.toasts = []
    reactiveToastStore.hideToast.mockReset()
    mockMatchMedia({
      '(hover: hover) and (pointer: fine)': true,
      '(prefers-reduced-motion: reduce)': false
    })
  })

  afterEach(() => {
    applyLiteMode(false, false)
    localStorage.clear()
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('persists lite mode state and updates root dataset/classes cleanly', () => {
    const { liteMode, setLiteMode, toggleLiteMode } = usePerformanceMode()
    expect(liteMode.value).toBe(false)
    expect(document.documentElement.dataset.uiEffects).toBe('full')

    document.documentElement.classList.add('liquid-glass-refract')
    setLiteMode(true)

    expect(liteMode.value).toBe(true)
    expect(localStorage.getItem('sub2api_ui_lite_mode')).toBe('1')
    expect(document.documentElement.dataset.uiEffects).toBe('lite')
    expect(document.documentElement.classList.contains('ui-lite-mode')).toBe(true)
    expect(document.documentElement.classList.contains('liquid-glass-refract')).toBe(false)

    toggleLiteMode()
    expect(liteMode.value).toBe(false)
    expect(localStorage.getItem('sub2api_ui_lite_mode')).toBe('0')
    expect(document.documentElement.dataset.uiEffects).toBe('full')
    expect(document.documentElement.classList.contains('ui-lite-mode')).toBe(false)

    localStorage.setItem('sub2api_ui_lite_mode', '1')
    initPerformanceMode()
    expect(liteMode.value).toBe(true)
    expect(document.documentElement.dataset.uiEffects).toBe('lite')
  })

  it('toggles lite mode in 1 click directly from the top bar button without opening the popover', async () => {
    const wrapper = mount(LiquidGlassControlCenter, {
      global: {
        stubs: {
          Icon: { template: '<span />' },
          Teleport: true
        }
      }
    })

    const quickToggle = wrapper.get('[data-testid="ui-lite-mode-toggle"]')
    expect(quickToggle.attributes('aria-pressed')).toBe('false')
    expect(wrapper.find('[data-testid="liquid-glass-studio-panel"]').exists()).toBe(false)

    await quickToggle.trigger('click')
    await nextTick()

    expect(quickToggle.attributes('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.uiEffects).toBe('lite')
    expect(wrapper.find('[data-testid="liquid-glass-studio-panel"]').exists()).toBe(false)

    wrapper.unmount()
  })

  it('unmounts optical aurora orbs cleanly in SpatialStageBackdrop when Lite Mode is active', async () => {
    const wrapper = mount(SpatialStageBackdrop, {
      props: { variant: 'home' }
    })

    expect(wrapper.find('[data-testid="spatial-stage-backdrop"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="spatial-stage-aura"]').exists()).toBe(true)
    expect(wrapper.findAll('.lg-aurora-orb').length).toBe(3)

    applyLiteMode(true, false)
    await nextTick()

    expect(wrapper.find('[data-testid="spatial-stage-aura"]').exists()).toBe(false)
    expect(wrapper.findAll('.lg-aurora-orb').length).toBe(0)
    // Crisp zero-blur dot grid remains unless unmountInLite is true
    expect(wrapper.find('.spatial-dot-grid').exists()).toBe(true)

    await wrapper.setProps({ unmountInLite: true })
    await nextTick()
    expect(wrapper.find('[data-testid="spatial-stage-backdrop"]').exists()).toBe(false)

    applyLiteMode(false, false)
    await nextTick()
    expect(wrapper.find('[data-testid="spatial-stage-aura"]').exists()).toBe(true)

    wrapper.unmount()
  })

  it('disables spotlight and tilt sheen layers in SpatialBentoCard under Lite Mode', async () => {
    const wrapper = mount(SpatialBentoCard, {
      props: { spotlight: true, tilt: true },
      slots: { default: '<p>Telemetry Card</p>' }
    })
    await nextTick()

    expect(wrapper.find('.sp-bento-spotlight').exists()).toBe(true)
    expect(wrapper.find('.sp-bento-sheen').exists()).toBe(true)
    expect(wrapper.classes()).not.toContain('sp-bento-card--lite')

    applyLiteMode(true, false)
    await nextTick()

    expect(wrapper.classes()).toContain('sp-bento-card--lite')
    expect(wrapper.find('.sp-bento-spotlight').exists()).toBe(false)
    expect(wrapper.find('.sp-bento-sheen').exists()).toBe(false)

    wrapper.unmount()
  })

  it('caps stacked Toast viewport at 3 cards, dismisses via appStore, and strips glass overlays in Lite Mode', async () => {
    reactiveToastStore.toasts = [
      { id: 't1', type: 'info', message: 'First queued notice', duration: 4000 },
      { id: 't2', type: 'success', title: 'Saved', message: 'API key generated', duration: 4000 },
      { id: 't3', type: 'warning', message: 'Quota nearing threshold', duration: 4000 },
      { id: 't4', type: 'error', message: 'Upstream timeout', duration: 4000 }
    ]

    const wrapper = mount(SpatialToast, {
      attachTo: document.body,
      global: {
        stubs: {
          transition: true,
          'transition-group': { template: '<div><slot /></div>' }
        }
      }
    })

    const viewport = document.body.querySelector<HTMLElement>('[data-testid="spatial-toast-viewport"]')
    expect(viewport).not.toBeNull()
    expect(viewport?.getAttribute('aria-live')).toBe('polite')
    expect(viewport?.querySelectorAll('[data-testid="spatial-toast-card"]').length).toBe(3)
    expect(viewport?.querySelector('[data-testid="spatial-toast-overflow"]')).not.toBeNull()
    expect(viewport?.querySelectorAll('.lg-lens-glint').length).toBe(3)

    // Dismiss visible toast calls appStore.hideToast
    const dismissBtn = viewport?.querySelector<HTMLButtonElement>('.sp-toast-close')
    dismissBtn?.click()
    await nextTick()
    expect(reactiveToastStore.hideToast).toHaveBeenCalledWith('t2')

    // Lite Mode switches viewport class and unmounts decorative glass glint/rim layers
    applyLiteMode(true, false)
    await nextTick()
    expect(viewport?.classList.contains('sp-toast-viewport--lite')).toBe(true)
    expect(viewport?.querySelectorAll('.lg-lens-glint').length).toBe(0)
    expect(viewport?.querySelectorAll('.lg-specular-rim').length).toBe(0)

    wrapper.unmount()
  })
})
