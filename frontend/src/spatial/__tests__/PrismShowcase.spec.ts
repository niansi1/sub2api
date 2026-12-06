import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { nextTick } from 'vue'
import OpticalRoutingShowcase from '../components/OpticalRoutingShowcase.vue'
import GatewayConnectCard from '../components/GatewayConnectCard.vue'
import OpticalPoolHealthCard from '../components/OpticalPoolHealthCard.vue'
import AuthLayout from '../overrides/components/layout/AuthLayout.vue'
import HomeView from '../overrides/views/HomeView.vue'
import { copyTextToClipboard, normalizeGatewayBaseUrl } from '../utils/gateway'
import { applyLiteMode } from '../composables/usePerformanceMode'
import type { DashboardStats } from '@/types'

const currentDir = dirname(fileURLToPath(import.meta.url))

const { mockPush, appStore, authStore } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  appStore: {
    siteName: 'Prism Gateway',
    siteLogo: '',
    apiBaseUrl: 'https://relay.example.com/v1/',
    docUrl: '',
    publicSettingsLoaded: true,
    cachedPublicSettings: {
      site_name: 'Prism Gateway',
      site_subtitle: 'One Key, Every Frontier Model',
      api_base_url: 'https://relay.example.com/v1/',
      compact_home_enabled: false,
      home_content: ''
    } as Record<string, unknown>,
    fetchPublicSettings: vi.fn()
  },
  authStore: {
    isAuthenticated: false,
    isAdmin: false,
    user: null as { email?: string } | null,
    checkAuth: vi.fn()
  }
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush })
}))

vi.mock('@/stores', () => ({
  useAppStore: () => appStore,
  useAuthStore: () => authStore
}))

vi.mock('@/stores/app', () => ({
  useAppStore: () => appStore
}))

vi.mock('vue-i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-i18n')>()
  return {
    ...actual,
    useI18n: () => ({ t: (key: string) => key, locale: { value: 'zh' } })
  }
})

describe('Luminal Prism Liquid Glass components & review regression guards', () => {
  const writeTextMock = vi.fn().mockResolvedValue(undefined)

  beforeEach(() => {
    mockPush.mockReset()
    writeTextMock.mockReset()
    writeTextMock.mockResolvedValue(undefined)
    appStore.fetchPublicSettings.mockClear()
    authStore.checkAuth.mockClear()
    appStore.siteLogo = ''
    appStore.apiBaseUrl = 'https://relay.example.com/v1/'
    appStore.cachedPublicSettings = {
      site_name: 'Prism Gateway',
      site_subtitle: 'One Key, Every Frontier Model',
      api_base_url: 'https://relay.example.com/v1/',
      compact_home_enabled: false,
      home_content: ''
    }
    localStorage.clear()
    document.documentElement.classList.remove('dark', 'ui-lite-mode', 'theme-switching')
    document.documentElement.removeAttribute('data-ui-effects')
    applyLiteMode(false)
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
      media: '',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    } as unknown as MediaQueryList)
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true })
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true
    })
  })

  afterEach(() => {
    applyLiteMode(false)
    vi.restoreAllMocks()
  })

  it('normalizes gateway URLs across /v1, /v1beta, and /antigravity/v1 suffixes', () => {
    expect(normalizeGatewayBaseUrl('https://api.prism.dev/v1/')).toBe('https://api.prism.dev')
    expect(normalizeGatewayBaseUrl('https://api.prism.dev/V1')).toBe('https://api.prism.dev')
    expect(normalizeGatewayBaseUrl('https://api.prism.dev/v1beta/')).toBe('https://api.prism.dev')
    expect(normalizeGatewayBaseUrl('https://api.prism.dev/antigravity/v1/')).toBe('https://api.prism.dev')
    expect(normalizeGatewayBaseUrl('http://192.168.1.50:8080///')).toBe('http://192.168.1.50:8080')
  })

  it('falls back to execCommand on insecure HTTP origins and returns false when copy fails', async () => {
    Object.defineProperty(window, 'isSecureContext', { value: false, configurable: true })
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })

    const execMock = vi.fn().mockReturnValue(true)
    Object.defineProperty(document, 'execCommand', { value: execMock, configurable: true })

    expect(await copyTextToClipboard('https://lan.local:8080')).toBe(true)
    expect(execMock).toHaveBeenCalledWith('copy')

    execMock.mockReturnValue(false)
    expect(await copyTextToClipboard('https://lan.local:8080')).toBe(false)
    expect(await copyTextToClipboard('')).toBe(false)
  })

  it('synchronizes all 4 provider cards (including Antigravity) with QuickStart tabs and avoids false copied state', async () => {
    const wrapper = mount(OpticalRoutingShowcase, {
      props: {
        siteName: 'Prism Gateway',
        apiBaseUrl: 'https://api.prism.dev/v1/'
      },
      global: {
        stubs: {
          Icon: { template: '<span />' }
        }
      }
    })

    // Default Claude protocol without doubled /v1
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain(
      'https://api.prism.dev/v1/messages'
    )
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).not.toContain('/v1/v1/')

    // Clicking GPT provider card switches protocol snippet to OpenAI
    await wrapper.get('[data-testid="provider-card-gpt"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain(
      'https://api.prism.dev/v1/chat/completions'
    )

    // Clicking Antigravity card switches to /antigravity/v1/messages (NOT back to Claude)
    await wrapper.get('[data-testid="provider-card-antigravity"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain(
      'https://api.prism.dev/antigravity/v1/messages'
    )
    expect(wrapper.get('[data-testid="quickstart-tab-antigravity"]').attributes('aria-selected')).toBe(
      'true'
    )

    // Clicking Gemini tab switches snippet to Gemini v1beta
    await wrapper.get('[data-testid="quickstart-tab-gemini"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain(
      'https://api.prism.dev/v1beta/models/gemini-2.5-pro:generateContent'
    )

    // Copy action writes exact cURL snippet to clipboard
    await wrapper.get('[data-testid="quickstart-copy-btn"]').trigger('click')
    await nextTick()
    expect(writeTextMock).toHaveBeenCalledTimes(1)
    expect(writeTextMock.mock.calls[0][0]).toContain(
      'curl https://api.prism.dev/v1beta/models/gemini-2.5-pro:generateContent'
    )
    expect(wrapper.get('[data-testid="quickstart-copy-btn"]').text()).toContain('已复制')

    // When both Clipboard API and execCommand fail, must NOT claim Copied
    writeTextMock.mockRejectedValueOnce(new Error('denied'))
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn().mockReturnValue(false),
      configurable: true
    })
    await wrapper.get('[data-testid="quickstart-copy-btn"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-copy-btn"]').text()).toContain('复制命令')
  })

  it('strips /v1 suffix, shows dynamic HTTP/HTTPS badge, copies URL, and navigates to /keys in GatewayConnectCard', async () => {
    const wrapper = mount(GatewayConnectCard, {
      global: {
        stubs: {
          Icon: { template: '<span />' }
        }
      }
    })

    expect(wrapper.get('[data-testid="gateway-endpoint-url"]').text()).toBe('https://relay.example.com')
    expect(wrapper.get('[data-testid="gateway-endpoint-scheme"]').text()).toBe('HTTPS')

    await wrapper.get('[data-testid="gateway-copy-endpoint"]').trigger('click')
    await nextTick()
    expect(writeTextMock).toHaveBeenCalledWith('https://relay.example.com')

    await wrapper.get('[data-testid="gateway-open-keys"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/keys')

    // Plain HTTP self-hosted origin reflects HTTP badge
    appStore.cachedPublicSettings = { api_base_url: 'http://127.0.0.1:8080/v1/' }
    const httpWrapper = mount(GatewayConnectCard, {
      global: { stubs: { Icon: { template: '<span />' } } }
    })
    expect(httpWrapper.get('[data-testid="gateway-endpoint-url"]').text()).toBe('http://127.0.0.1:8080')
    expect(httpWrapper.get('[data-testid="gateway-endpoint-scheme"]').text()).toBe('HTTP')
  })

  it('computes pool health, accurate cache read share (including cache creation), and handles zero-account boundaries honestly', async () => {
    const baseStats = {
      total_users: 10,
      today_new_users: 2,
      active_users: 5,
      hourly_active_users: 3,
      stats_updated_at: '',
      stats_stale: false,
      total_api_keys: 20,
      active_api_keys: 18,
      total_accounts: 8,
      normal_accounts: 6,
      error_accounts: 1,
      ratelimit_accounts: 1,
      overload_accounts: 0,
      total_requests: 100,
      total_input_tokens: 1000,
      total_output_tokens: 500,
      total_cache_creation_tokens: 1000,
      total_cache_read_tokens: 3000,
      total_tokens: 5500,
      total_cost: 10,
      total_actual_cost: 8,
      total_account_cost: 7,
      today_requests: 10,
      today_input_tokens: 200,
      today_output_tokens: 100,
      today_cache_creation_tokens: 200,
      today_cache_read_tokens: 600,
      today_tokens: 1100,
      today_cost: 1,
      today_actual_cost: 0.8,
      today_account_cost: 0.7,
      rpm: 2,
      tpm: 300,
      average_duration_ms: 420
    } as DashboardStats

    const wrapper = mount(OpticalPoolHealthCard, {
      props: { stats: baseStats },
      global: {
        stubs: {
          Icon: { template: '<span />' }
        }
      }
    })

    // 6 / 8 = 75%
    expect(wrapper.get('[data-testid="pool-health-percent"]').text()).toBe('75%')
    // 600 / (200 input + 200 cache_creation + 600 cache_read) = 60%
    expect(wrapper.get('[data-testid="pool-cache-hit-percent"]').text()).toBe('60%')

    await wrapper.get('[data-testid="pool-manage-accounts"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/admin/accounts')

    await wrapper.get('[data-testid="pool-open-ops"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/admin/ops')

    // Edge case: zero accounts and zero tokens must report 0% (not a misleading 100% healthy bar) and never NaN
    await wrapper.setProps({
      stats: {
        ...baseStats,
        total_accounts: 0,
        normal_accounts: 0,
        error_accounts: 0,
        ratelimit_accounts: 0,
        today_input_tokens: 0,
        today_cache_creation_tokens: 0,
        today_cache_read_tokens: 0,
        total_input_tokens: 0,
        total_cache_creation_tokens: 0,
        total_cache_read_tokens: 0
      }
    })
    await nextTick()
    expect(wrapper.get('[data-testid="pool-health-percent"]').text()).toBe('0%')
    expect(wrapper.get('[data-testid="pool-cache-hit-percent"]').text()).toBe('0%')
  })

  it('sanitizes siteLogo, avoids nested LiquidGlassSurface artifacts, and syncs theme toggle in AuthLayout', async () => {
    appStore.siteLogo = 'javascript:alert(1)'
    const wrapper = mount(AuthLayout, {
      slots: {
        default: '<form data-testid="auth-form">Sign In</form>',
        footer: '<div data-testid="auth-footer">Footer</div>'
      },
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          LocaleSwitcher: { template: '<div />' },
          LiquidGlassControlCenter: { template: '<div />' },
          Icon: { template: '<span />' }
        }
      }
    })

    expect(wrapper.get('[data-testid="auth-form"]').text()).toBe('Sign In')
    expect(wrapper.get('[data-testid="auth-footer"]').text()).toBe('Footer')
    expect(wrapper.html()).not.toContain('javascript:')
    expect(wrapper.text()).not.toContain('C11')
    expect(wrapper.text()).not.toContain('C7')

    // Zero nested .lg-surface elements inside another .lg-surface (prevents Chromium backdrop-filter artifact)
    const surfaces = Array.from(wrapper.element.querySelectorAll('.lg-surface'))
    const nested = surfaces.filter((el) => el.parentElement?.closest('.lg-surface'))
    expect(nested.length).toBe(0)

    // Direct theme toggle syncs with DOM dark class
    await wrapper.get('[data-testid="auth-theme-toggle"]').trigger('click')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    await wrapper.get('[data-testid="auth-theme-toggle"]').trigger('click')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    wrapper.unmount()
  })

  it('keeps HomeView navbar theme icon synced with external dark toggles and updates brand badge in Lite Mode', async () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          LocaleSwitcher: { template: '<div />' },
          LiquidGlassControlCenter: { template: '<div />' },
          Icon: { props: ['name'], template: '<span :data-icon="name" />' }
        }
      }
    })

    await nextTick()
    const themeBtn = wrapper.get('[data-testid="home-theme-toggle"]')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(themeBtn.get('[data-icon]').attributes('data-icon')).toBe('moon')

    // Simulate external toggle from LiquidGlassControlCenter
    document.documentElement.classList.add('dark')
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(themeBtn.get('[data-icon]').attributes('data-icon')).toBe('sun')

    // Clicking once switches cleanly back to light mode
    await themeBtn.trigger('click')
    await nextTick()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(themeBtn.get('[data-icon]').attributes('data-icon')).toBe('moon')

    // Lite mode switches navbar badge away from Liquid Glass
    expect(wrapper.get('[data-testid="home-brand-mode-badge"]').text()).toBe('Liquid Glass')
    applyLiteMode(true)
    await nextTick()
    expect(wrapper.get('[data-testid="home-brand-mode-badge"]').text()).not.toBe('Liquid Glass')

    wrapper.unmount()
  })

  it('keeps AppLayout direct slot child for TablePageLayout :has() rules and eliminates Lite Mode blur leaks in CSS', () => {
    const appLayout = readFileSync(
      resolve(currentDir, '../overrides/components/layout/AppLayout.vue'),
      'utf8'
    )
    const cockpitCss = readFileSync(resolve(currentDir, '../styles/cockpit-system.css'), 'utf8')

    // AppLayout must not wrap <slot /> in a transformed .lg-page-stage container
    expect(appLayout).not.toContain('class="lg-page-stage"')

    // Lite Mode CSS must reset backdrop-filter on table-scroll-container, sticky-col, badge, and pagination
    expect(cockpitCss).toContain("html[data-ui-effects='lite'] .spatial-cockpit-root .table-scroll-container")
    expect(cockpitCss).toContain("html[data-ui-effects='lite'] .spatial-cockpit-root .table-wrapper tbody .sticky-col")
    expect(cockpitCss).toContain("html[data-ui-effects='lite'] .spatial-cockpit-root .badge")
    expect(cockpitCss).toContain(
      "html[data-ui-effects='lite'] .spatial-cockpit-root .table-page-layout > .layout-section-scrollable + .layout-section-fixed > div"
    )
  })

  it('mounts interactive VersionBadge in SpatialNavIsland outside LiquidGlassSurface and router-link', () => {
    const navSrc = readFileSync(
      resolve(currentDir, '../components/SpatialNavIsland.vue'),
      'utf-8'
    )
    expect(navSrc).toContain("import VersionBadge from '@/components/common/VersionBadge.vue'")
    expect(navSrc).toContain('data-testid="spatial-version-badge"')
    expect(navSrc).toContain('<VersionBadge :version="siteVersion" />')
    // Must appear after </LiquidGlassSurface> of Island 1 so dropdown is never clipped by overflow: hidden
    const closeGlassIdx = navSrc.indexOf('</LiquidGlassSurface>')
    const badgeIdx = navSrc.indexOf('<VersionBadge :version="siteVersion" />')
    expect(closeGlassIdx).toBeGreaterThan(-1)
    expect(badgeIdx).toBeGreaterThan(closeGlassIdx)

    const cssSrc = readFileSync(resolve(currentDir, '../styles/cockpit-system.css'), 'utf-8')
    expect(cssSrc).toContain('.spatial-version-host')
    expect(cssSrc).toContain("html[data-ui-effects='lite'] .spatial-version-host")
  })
})
