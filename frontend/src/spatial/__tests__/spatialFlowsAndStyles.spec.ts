import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import CommandPalette from '../components/CommandPalette.vue'
import SpatialAppHeader from '../overrides/components/layout/AppHeader.vue'
import { applyLayoutMode } from '../composables/useLayoutMode'
import { useCommandPalette } from '../composables/useSpatialNavigation'

const { mockPush, appStore, authStore, adminSettingsStore, onboardingStore } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  appStore: {
    docUrl: 'https://docs.example.com',
    cachedPublicSettings: {},
    toggleMobileSidebar: vi.fn()
  },
  authStore: {
    user: {
      id: 1,
      username: 'Niansi',
      email: 'researcher@lidar-lab.dev',
      role: 'admin',
      balance: 248.5
    },
    isAdmin: true,
    isSimpleMode: false,
    logout: vi.fn()
  },
  adminSettingsStore: {
    customMenuItems: [] as Array<{ id: string; label: string }>,
    fetch: vi.fn().mockResolvedValue(undefined)
  },
  onboardingStore: {
    replay: vi.fn()
  }
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useRoute: () => ({ name: 'AdminAccounts', path: '/admin/accounts', params: {}, meta: { title: 'Accounts' } })
}))

vi.mock('@/stores', () => ({
  useAppStore: () => appStore,
  useAuthStore: () => authStore,
  useAdminSettingsStore: () => adminSettingsStore,
  useOnboardingStore: () => onboardingStore
}))

vi.mock('@/composables/useBatchImageAccess', () => ({
  useBatchImageAccess: () => ({
    canUseBatchImage: { value: false },
    refreshBatchImageAccess: vi.fn().mockResolvedValue(undefined)
  })
}))

vi.mock('vue-i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-i18n')>()
  return {
    ...actual,
    useI18n: () => ({ t: (key: string) => key, locale: { value: 'zh' } })
  }
})

const dir = dirname(fileURLToPath(import.meta.url))
const stylesDir = resolve(dir, '../styles')

describe('Round 2 Liquid Glass polish & spatial flow invariants', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    document.body.innerHTML = ''
    document.documentElement.className = ''
    mockPush.mockReset()
    adminSettingsStore.fetch.mockClear()
    useCommandPalette().closeCommandPalette()
    applyLayoutMode('island')
  })

  afterEach(() => {
    useCommandPalette().closeCommandPalette()
    document.body.innerHTML = ''
  })

  it('opens CommandPalette on Ctrl+K with an independent backdrop scrim sibling and closes on Escape', async () => {
    const wrapper = mount(CommandPalette, {
      attachTo: document.body,
      global: {
        stubs: {
          Icon: { template: '<span />' },
          transition: true
        }
      }
    })

    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
    await wrapper.vm.$nextTick()

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    const scrim = document.body.querySelector<HTMLElement>('[data-testid="command-palette-scrim"]')
    expect(dialog).not.toBeNull()
    expect(scrim).not.toBeNull()
    // Scrim must be a sibling rather than an ancestor of dialog to avoid Chromium nested backdrop-filter suppression
    expect(scrim?.contains(dialog)).toBe(false)
    expect(dialog?.parentElement).toBe(scrim?.parentElement)

    // Filter entries & close via global Escape
    const input = dialog?.querySelector<HTMLInputElement>('input')
    expect(input).not.toBeNull()
    if (input) {
      input.value = 'glacier'
      input.dispatchEvent(new Event('input'))
      await wrapper.vm.$nextTick()
      expect(dialog?.querySelectorAll('button').length).toBeGreaterThanOrEqual(1)
    }

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    wrapper.unmount()
  })

  it('teleports the sidebar-mode AppHeader user menu to body outside <header> and closes on Escape', async () => {
    applyLayoutMode('sidebar')
    const host = document.createElement('div')
    document.body.appendChild(host)

    const wrapper = mount(SpatialAppHeader, {
      attachTo: host,
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          SpatialNavIsland: { template: '<div data-testid="island-stub" />' },
          LiquidGlassControlCenter: { template: '<div data-testid="cc-stub" />' },
          AnnouncementBell: { template: '<div />' },
          LocaleSwitcher: { template: '<div />' },
          SubscriptionProgressMini: { template: '<div />' },
          Icon: { template: '<span />' },
          transition: true
        }
      }
    })

    const header = wrapper.find('header')
    expect(header.exists()).toBe(true)
    expect(document.body.querySelector('[data-testid="sidebar-header-user-menu"]')).toBeNull()

    await wrapper.get('[data-testid="sidebar-header-user-trigger"]').trigger('click')
    await wrapper.vm.$nextTick()

    const menu = document.body.querySelector<HTMLElement>('[data-testid="sidebar-header-user-menu"]')
    expect(menu).not.toBeNull()
    expect(header.element.contains(menu)).toBe(false)
    expect(document.body.contains(menu)).toBe(true)
    expect(Number.parseInt(menu?.style.left || '0', 10)).toBeGreaterThanOrEqual(12)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[data-testid="sidebar-header-user-menu"]')).toBeNull()

    wrapper.unmount()
  })

  it('keeps DataTable scrollbar-corner transparency, mobile glass cards, and mobile dock clearance CSS rules intact', () => {
    const cockpitCss = readFileSync(resolve(stylesDir, 'cockpit-system.css'), 'utf8')
    const glassCss = readFileSync(resolve(stylesDir, 'liquid-glass.css'), 'utf8')

    // 1. Dark-mode DataTable scrollbar corner transparency + horizontal track corner inset
    expect(cockpitCss).toContain('.table-wrapper::-webkit-scrollbar-corner')
    expect(cockpitCss).toContain('.table-wrapper::-webkit-scrollbar-track:horizontal')
    // 2. Mobile TablePageLayout height reset + transparent mobile container + Liquid Glass mobile cards
    expect(cockpitCss).toMatch(/\.table-page-layout\.mobile-mode\s*\{\s*height:\s*auto\s*!important;/)
    expect(cockpitCss).toContain('.table-page-layout.mobile-mode .table-scroll-container .space-y-3 > div.rounded-lg')
    expect(cockpitCss).toContain(':has(> .space-y-3 > [data-field])')
    // 3. Scrollable dock bottom clearance with safe-area-inset-bottom
    expect(cockpitCss).toContain("html[data-layout-mode='island'][data-spatial-dock='on'] .spatial-cockpit-root main")
    expect(cockpitCss).toContain('env(safe-area-inset-bottom')
    // 4. Crisp modal overlay & dividers in liquid-glass.css
    expect(glassCss).toContain('.dark .modal-overlay')
    expect(glassCss).toContain('.modal-header,')
  })
})
