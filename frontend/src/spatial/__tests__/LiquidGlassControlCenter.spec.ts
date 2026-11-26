import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LiquidGlassControlCenter from '../components/LiquidGlassControlCenter.vue'
import { applyGlassMaterial } from '../composables/useGlassMaterial'
import { applyColorTheme } from '../composables/useColorTheme'

describe('LiquidGlassControlCenter', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    delete document.documentElement.dataset.glassMaterial
    delete document.documentElement.dataset.colorTheme
    applyGlassMaterial('clear')
    applyColorTheme('astral')
  })

  it('opens the Liquid Glass studio popover, switches glass materials & palettes, and closes on Escape', async () => {
    const wrapper = mount(LiquidGlassControlCenter, {
      props: { showWorkspaceControls: true },
      global: {
        stubs: {
          Icon: { template: '<span data-testid="icon" />' },
          transition: true
        }
      }
    })

    expect(wrapper.find('[data-testid="liquid-glass-studio-panel"]').exists()).toBe(false)

    await wrapper.get('[data-testid="liquid-glass-studio-trigger"]').trigger('click')
    expect(wrapper.get('[data-testid="liquid-glass-studio-trigger"]').attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('[data-testid="liquid-glass-studio-panel"]').exists()).toBe(true)

    // Switch material clear -> prism -> regular
    await wrapper.get('[data-testid="glass-mode-prism"]').trigger('click')
    expect(document.documentElement.dataset.glassMaterial).toBe('prism')
    expect(localStorage.getItem('sub2api_glass_material')).toBe('prism')

    await wrapper.get('[data-testid="glass-mode-regular"]').trigger('click')
    expect(document.documentElement.dataset.glassMaterial).toBe('regular')
    expect(localStorage.getItem('sub2api_glass_material')).toBe('regular')

    // Switch palette across all 4 optical palettes
    for (const id of ['glacier', 'magma', 'prism', 'astral'] as const) {
      await wrapper.get(`[data-testid="palette-${id}"]`).trigger('click')
      expect(document.documentElement.dataset.colorTheme).toBe(id)
      expect(localStorage.getItem('sub2api_color_theme')).toBe(id)
    }

    // Escape closes popover cleanly
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[data-testid="liquid-glass-studio-trigger"]').attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('[data-testid="liquid-glass-studio-panel"]').exists()).toBe(false)

    wrapper.unmount()
  })
})
