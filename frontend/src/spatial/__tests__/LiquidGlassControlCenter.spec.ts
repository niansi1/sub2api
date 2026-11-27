import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LiquidGlassControlCenter from '../components/LiquidGlassControlCenter.vue'
import { applyGlassMaterial } from '../composables/useGlassMaterial'
import { applyColorTheme } from '../composables/useColorTheme'

describe('LiquidGlassControlCenter', () => {
  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = ''
    document.documentElement.className = ''
    delete document.documentElement.dataset.glassMaterial
    delete document.documentElement.dataset.colorTheme
    applyGlassMaterial('clear')
    applyColorTheme('astral')
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('teleports popover to body, clamps within mobile viewport, switches glass materials & palettes, and closes on Escape', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)

    const wrapper = mount(LiquidGlassControlCenter, {
      attachTo: host,
      props: { showWorkspaceControls: true },
      global: {
        stubs: {
          Icon: { template: '<span data-testid="icon" />' },
          transition: true
        }
      }
    })

    expect(document.body.querySelector('[data-testid="liquid-glass-studio-panel"]')).toBeNull()

    await wrapper.get('[data-testid="liquid-glass-studio-trigger"]').trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.get('[data-testid="liquid-glass-studio-trigger"]').attributes('aria-expanded')).toBe('true')
    const panel = document.body.querySelector<HTMLElement>('[data-testid="liquid-glass-studio-panel"]')
    expect(panel).not.toBeNull()
    // Teleported out of trigger host directly into document.body (outside any ancestor backdrop-filter)
    expect(host.contains(panel)).toBe(false)
    expect(document.body.contains(panel)).toBe(true)
    // Clamped inside viewport (>= 12px margin)
    expect(Number.parseInt(panel?.style.left || '0', 10)).toBeGreaterThanOrEqual(12)

    // Switch material clear -> prism -> regular
    panel?.querySelector<HTMLButtonElement>('[data-testid="glass-mode-prism"]')?.click()
    await wrapper.vm.$nextTick()
    expect(document.documentElement.dataset.glassMaterial).toBe('prism')
    expect(localStorage.getItem('sub2api_glass_material')).toBe('prism')

    panel?.querySelector<HTMLButtonElement>('[data-testid="glass-mode-regular"]')?.click()
    await wrapper.vm.$nextTick()
    expect(document.documentElement.dataset.glassMaterial).toBe('regular')
    expect(localStorage.getItem('sub2api_glass_material')).toBe('regular')

    // Switch palette across all 4 optical palettes
    for (const id of ['glacier', 'magma', 'prism', 'astral'] as const) {
      panel?.querySelector<HTMLButtonElement>(`[data-testid="palette-${id}"]`)?.click()
      await wrapper.vm.$nextTick()
      expect(document.documentElement.dataset.colorTheme).toBe(id)
      expect(localStorage.getItem('sub2api_color_theme')).toBe(id)
    }

    // Clicking inside the teleported panel keeps it open
    panel?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[data-testid="liquid-glass-studio-panel"]')).not.toBeNull()

    // Escape closes popover cleanly
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[data-testid="liquid-glass-studio-trigger"]').attributes('aria-expanded')).toBe('false')
    expect(document.body.querySelector('[data-testid="liquid-glass-studio-panel"]')).toBeNull()

    wrapper.unmount()
  })
})
