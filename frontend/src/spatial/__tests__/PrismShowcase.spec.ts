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
import CommandPalette from '../components/CommandPalette.vue'
import UserDashboardQuickActions from '../overrides/components/user/dashboard/UserDashboardQuickActions.vue'
import SpatialSegmentedControl from '../components/primitives/SpatialSegmentedControl.vue'
import SpatialSwitch from '../components/primitives/SpatialSwitch.vue'
import SpatialStatusPill from '../components/primitives/SpatialStatusPill.vue'
import SpatialKpiCard from '../components/dashboard/SpatialKpiCard.vue'
import SpatialBarList from '../components/dashboard/SpatialBarList.vue'
import { copyTextToClipboard, normalizeGatewayBaseUrl } from '../utils/gateway'
import { applyLiteMode } from '../composables/usePerformanceMode'
import { setDark, useColorMode } from '../composables/useColorMode'
import { useCommandPalette } from '../composables/useSpatialNavigation'
import type { DashboardStats } from '@/types'

const currentDir = dirname(fileURLToPath(import.meta.url))

const { mockPush, appStore, authStore, adminSettingsStore, redeemFlagRef } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  redeemFlagRef: { enabled: false },
  appStore: {
    siteName: 'HUBU_Lidar',
    siteLogo: '',
    apiBaseUrl: 'https://relay.example.com/v1/',
    docUrl: '',
    publicSettingsLoaded: true,
    cachedPublicSettings: {
      site_name: 'HUBU_Lidar',
      site_subtitle: 'HUBU304Lidar 内部 AI 模型共享网关',
      api_base_url: 'https://relay.example.com/v1/',
      compact_home_enabled: false,
      home_content: ''
    } as Record<string, unknown>,
    fetchPublicSettings: vi.fn()
  },
  authStore: {
    isAuthenticated: false,
    isAdmin: false,
    isSimpleMode: false,
    user: null as { email?: string } | null,
    checkAuth: vi.fn()
  },
  adminSettingsStore: {
    customMenuItems: [] as Array<{ id: string; label: string }>,
    fetch: vi.fn().mockResolvedValue(undefined)
  }
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useRoute: () => ({ name: 'Dashboard', path: '/dashboard', params: {}, meta: {} })
}))

vi.mock('@/stores', () => ({
  useAppStore: () => appStore,
  useAuthStore: () => authStore,
  useAdminSettingsStore: () => adminSettingsStore
}))

vi.mock('@/stores/app', () => ({
  useAppStore: () => appStore
}))

vi.mock('@/composables/useBatchImageAccess', () => ({
  useBatchImageAccess: () => ({
    canUseBatchImage: { value: false },
    refreshBatchImageAccess: vi.fn().mockResolvedValue(undefined)
  })
}))

vi.mock('@/utils/featureFlags', () => ({
  FeatureFlags: { redeem: 'redeem' },
  isFeatureFlagEnabled: (flag: string) => (flag === 'redeem' ? redeemFlagRef.enabled : false)
}))

vi.mock('vue-i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-i18n')>()
  return {
    ...actual,
    useI18n: () => ({ t: (key: string) => key, locale: { value: 'zh' } })
  }
})

describe('Luminal Prism Liquid Glass components, OCULI primitives & regression guards', () => {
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
      site_name: 'HUBU_Lidar',
      site_subtitle: 'HUBU304Lidar 内部 AI 模型共享网关',
      api_base_url: 'https://relay.example.com/v1/',
      compact_home_enabled: false,
      home_content: ''
    }
    redeemFlagRef.enabled = false
    localStorage.clear()
    document.body.innerHTML = ''
    document.documentElement.classList.remove('dark', 'ui-lite-mode', 'theme-switching')
    document.documentElement.removeAttribute('data-ui-effects')
    setDark(false, { instant: false, persist: false })
    applyLiteMode(false, false)
    useCommandPalette().closeCommandPalette()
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
    useCommandPalette().closeCommandPalette()
    applyLiteMode(false, false)
    setDark(false, { instant: false, persist: false })
    document.body.innerHTML = ''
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

  it('synchronizes all 4 provider cards & 3 code formats (cURL/Python/Env) and resets stale copied state', async () => {
    const wrapper = mount(OpticalRoutingShowcase, {
      props: {
        siteName: 'HUBU_Lidar',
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

    // Switch snippet format to Python & CLI/Env via SpatialSegmentedControl
    await wrapper.get('[data-testid="quickstart-format-python"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain('OpenAI(')
    expect(wrapper.get('[data-testid="quickstart-copy-btn"]').text()).toContain('复制代码')

    await wrapper.get('[data-testid="quickstart-format-env"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain('OPENAI_BASE_URL=')
    expect(wrapper.get('[data-testid="quickstart-copy-btn"]').text()).toContain('复制配置')

    // Switch back to cURL and test Antigravity + Gemini tabs
    await wrapper.get('[data-testid="quickstart-format-curl"]').trigger('click')
    await nextTick()
    await wrapper.get('[data-testid="provider-card-antigravity"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-code"]').text()).toContain(
      'https://api.prism.dev/antigravity/v1/messages'
    )
    expect(
      wrapper
        .get('[data-testid="quickstart-tab-antigravity"]')
        .element.closest('[role="tab"]')
        ?.getAttribute('aria-selected')
    ).toBe('true')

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

    // Switching format resets stale copied label immediately
    await wrapper.get('[data-testid="quickstart-format-python"]').trigger('click')
    await nextTick()
    expect(wrapper.get('[data-testid="quickstart-copy-btn"]').text()).toContain('复制代码')

    // When both Clipboard API and execCommand fail, must NOT claim Copied
    await wrapper.get('[data-testid="quickstart-format-curl"]').trigger('click')
    await nextTick()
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

    expect(wrapper.get('[data-testid="pool-health-percent"]').text()).toBe('75%')
    expect(wrapper.get('[data-testid="pool-cache-hit-percent"]').text()).toBe('60%')

    await wrapper.get('[data-testid="pool-manage-accounts"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/admin/accounts')

    await wrapper.get('[data-testid="pool-open-ops"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/admin/ops')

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

  it('sanitizes siteLogo, shows HUBU304Lidar gateway pill, avoids nested LiquidGlassSurface, and syncs theme toggle in AuthLayout', async () => {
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
    expect(wrapper.get('[data-testid="auth-gateway-pill"]').text()).toContain('HUBU304Lidar')
    expect(wrapper.html()).not.toContain('javascript:')

    const surfaces = Array.from(wrapper.element.querySelectorAll('.lg-surface'))
    const nested = surfaces.filter((el) => el.parentElement?.closest('.lg-surface'))
    expect(nested.length).toBe(0)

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

    document.documentElement.classList.add('dark')
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(themeBtn.get('[data-icon]').attributes('data-icon')).toBe('sun')

    await themeBtn.trigger('click')
    await nextTick()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(themeBtn.get('[data-icon]').attributes('data-icon')).toBe('moon')

    expect(wrapper.get('[data-testid="home-brand-mode-badge"]').text()).toBe('Liquid Glass')
    applyLiteMode(true)
    await nextTick()
    expect(wrapper.get('[data-testid="home-brand-mode-badge"]').text()).not.toBe('Liquid Glass')

    wrapper.unmount()
  })

  it('gates /redeem in UserDashboardQuickActions behind FeatureFlags.redeem', async () => {
    redeemFlagRef.enabled = false
    const hiddenWrapper = mount(UserDashboardQuickActions, {
      global: { stubs: { Icon: { template: '<span />' } } }
    })
    expect(hiddenWrapper.find('[data-testid="quick-action-redeem"]').exists()).toBe(false)

    redeemFlagRef.enabled = true
    const visibleWrapper = mount(UserDashboardQuickActions, {
      global: { stubs: { Icon: { template: '<span />' } } }
    })
    await visibleWrapper.get('[data-testid="quick-action-redeem"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/redeem')
  })

  it('keeps useColorMode reactively synced for Chart.js dark-mode updates and wires admin DashboardView to it', async () => {
    const { isDark, colorMode, toggleColorMode } = useColorMode()
    expect(isDark.value).toBe(false)
    expect(colorMode.value).toBe('light')

    toggleColorMode()
    expect(isDark.value).toBe(true)
    expect(colorMode.value).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    // External DOM mutation observed by shared MutationObserver
    document.documentElement.classList.remove('dark')
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(isDark.value).toBe(false)
    expect(colorMode.value).toBe('light')

    const adminDashSrc = readFileSync(
      resolve(currentDir, '../overrides/views/admin/DashboardView.vue'),
      'utf8'
    )
    expect(adminDashSrc).toContain('useColorMode')
    expect(adminDashSrc).not.toContain('animate-ping')
  })

  it('exposes WAI-ARIA combobox, listbox, and aria-activedescendant in CommandPalette', async () => {
    const wrapper = mount(CommandPalette, {
      attachTo: document.body,
      global: {
        stubs: {
          Icon: { template: '<span />' },
          transition: true
        }
      }
    })

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
    await nextTick()

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    const combobox = dialog?.querySelector<HTMLInputElement>('[role="combobox"]')
    const listbox = dialog?.querySelector<HTMLElement>('[role="listbox"]')
    expect(combobox).not.toBeNull()
    expect(listbox).not.toBeNull()
    expect(combobox?.getAttribute('aria-expanded')).toBe('true')
    expect(combobox?.getAttribute('aria-controls')).toBe(listbox?.id)
    expect(combobox?.getAttribute('aria-activedescendant')).toBeTruthy()
    expect(dialog?.querySelectorAll('.sp-kbd').length).toBeGreaterThanOrEqual(1)

    wrapper.unmount()
  })

  it('supports keyboard ARIA tablist nav in SpatialSegmentedControl, switch toggling, status pill Lite Mode, and KPI/BarList telemetry', async () => {
    // 1. SpatialSegmentedControl
    const seg = mount(SpatialSegmentedControl, {
      props: {
        modelValue: '24h',
        options: [
          { value: '24h', label: '24H' },
          { value: '7d', label: '7D' },
          { value: '30d', label: '30D' }
        ],
        ariaLabel: 'Range'
      }
    })
    const tabs = seg.findAll('[role="tab"]')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    await tabs[0].trigger('keydown', { key: 'ArrowRight' })
    expect(seg.emitted('update:modelValue')?.[0]).toEqual(['7d'])
    await tabs[0].trigger('keydown', { key: 'End' })
    expect(seg.emitted('update:modelValue')?.[1]).toEqual(['30d'])

    // 2. SpatialSwitch
    const sw = mount(SpatialSwitch, {
      props: { modelValue: false, label: 'Lite Mode' }
    })
    expect(sw.attributes('role')).toBe('switch')
    expect(sw.attributes('aria-checked')).toBe('false')
    await sw.trigger('click')
    expect(sw.emitted('update:modelValue')?.[0]).toEqual([true])

    // 3. SpatialStatusPill
    const pill = mount(SpatialStatusPill, {
      props: { tone: 'ok', pulse: true, label: 'Online' }
    })
    expect(pill.attributes('data-tone')).toBe('ok')
    expect(pill.find('.sp-status-halo').exists()).toBe(true)
    applyLiteMode(true, false)
    await nextTick()
    expect(pill.find('.sp-status-halo').exists()).toBe(false)
    applyLiteMode(false, false)

    // 4. SpatialKpiCard & SpatialBarList
    const kpi = mount(SpatialKpiCard, {
      props: { label: 'Tokens', value: '1.2M', index: '01', delta: '+12%', tone: 'ok', progress: 72 }
    })
    expect(kpi.find('.sp-kpi-figure').classes()).toContain('sp-tabular')
    expect(kpi.find('.sp-kpi-meter-fill').attributes('style')).toContain('width: 72%')

    const bars = mount(SpatialBarList, {
      props: {
        interactive: true,
        items: [
          { id: 'claude', label: 'claude-sonnet-4', value: 80, valueText: '80k' },
          { id: 'gpt', label: 'gpt-4.1', value: 20, valueText: '20k' }
        ]
      }
    })
    const rows = bars.findAll('.sp-bar-row')
    expect(rows.length).toBe(2)
    await rows[0].trigger('click')
    expect(bars.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'claude' })
  })

  it('keeps AppLayout direct slot child for TablePageLayout :has() rules and eliminates Lite Mode blur leaks in CSS', () => {
    const appLayout = readFileSync(
      resolve(currentDir, '../overrides/components/layout/AppLayout.vue'),
      'utf8'
    )
    const cockpitCss = readFileSync(resolve(currentDir, '../styles/cockpit-system.css'), 'utf8')

    expect(appLayout).not.toContain('class="lg-page-stage"')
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
    const closeGlassIdx = navSrc.indexOf('</LiquidGlassSurface>')
    const badgeIdx = navSrc.indexOf('<VersionBadge :version="siteVersion" />')
    expect(closeGlassIdx).toBeGreaterThan(-1)
    expect(badgeIdx).toBeGreaterThan(closeGlassIdx)

    const cssSrc = readFileSync(resolve(currentDir, '../styles/cockpit-system.css'), 'utf-8')
    expect(cssSrc).toContain('.spatial-version-host')
    expect(cssSrc).toContain("html[data-ui-effects='lite'] .spatial-version-host")
  })
})
