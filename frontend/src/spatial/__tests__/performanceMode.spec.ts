import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { applyLiteMode, initPerformanceMode, usePerformanceMode } from '../composables/usePerformanceMode'
import LiquidGlassControlCenter from '../components/LiquidGlassControlCenter.vue'
import LidarViewportCard from '../components/LidarViewportCard.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    locale: { value: 'zh' },
    t: (k: string) => k
  })
}))

describe('Lite Performance Mode', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-ui-effects')
    document.documentElement.classList.remove('ui-lite-mode', 'liquid-glass-refract', 'theme-switching')
    applyLiteMode(false, false)
  })

  afterEach(() => {
    applyLiteMode(false, false)
    localStorage.clear()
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
  })

  it('unmounts the 3D LiDAR canvas in LidarViewportCard when lite mode is active', async () => {
    const wrapper = mount(LidarViewportCard, {
      global: {
        stubs: {
          LidarPointCloudCanvas: { template: '<canvas data-testid="lidar-canvas-stub" />' }
        }
      }
    })

    expect(wrapper.find('[data-testid="lidar-canvas-stub"]').exists()).toBe(true)

    applyLiteMode(true, false)
    await nextTick()

    expect(wrapper.find('[data-testid="lidar-canvas-stub"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="lidar-lite-standby"]').exists()).toBe(true)

    await wrapper.get('[data-testid="lidar-lite-resume"]').trigger('click')
    await nextTick()

    expect(document.documentElement.dataset.uiEffects).toBe('full')
    expect(wrapper.find('[data-testid="lidar-canvas-stub"]').exists()).toBe(true)
  })
})
