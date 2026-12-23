import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { nextTick } from 'vue'
import SpatialHomeView from '../overrides/views/HomeView.vue'
import { applyLiteMode } from '../composables/usePerformanceMode'

const { appStore, authStore } = vi.hoisted(() => ({
  appStore: {
    cachedPublicSettings: {} as Record<string, unknown>,
    siteName: 'HUBU_Lidar',
    siteLogo: '',
    apiBaseUrl: 'https://hubu304.example.edu/v1/',
    docUrl: '',
    publicSettingsLoaded: true,
    fetchPublicSettings: vi.fn()
  },
  authStore: {
    isAuthenticated: false,
    isAdmin: false,
    user: null as { email?: string } | null,
    checkAuth: vi.fn()
  }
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

function mountSpatialHome(settings: Record<string, unknown> = {}) {
  appStore.cachedPublicSettings = {
    site_name: 'HUBU_Lidar',
    site_subtitle: 'HUBU304Lidar 内部 AI 模型共享网关',
    api_base_url: 'https://hubu304.example.edu/v1/',
    contact_info: 'admin@hubu304.example.edu',
    registration_enabled: false,
    ...settings
  }

  return mount(SpatialHomeView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
        LocaleSwitcher: { template: '<div data-testid="locale-switcher" />' },
        Icon: { template: '<span data-testid="icon" />' }
      }
    }
  })
}

describe('SpatialHomeView (HUBU304Lidar non-commercial Liquid Glass portal)', () => {
  const writeTextMock = vi.fn().mockResolvedValue(undefined)

  beforeEach(() => {
    authStore.isAuthenticated = false
    authStore.isAdmin = false
    authStore.user = null
    authStore.checkAuth.mockClear()
    appStore.fetchPublicSettings.mockClear()
    writeTextMock.mockReset()
    writeTextMock.mockResolvedValue(undefined)
    localStorage.clear()
    applyLiteMode(false, false)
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
    applyLiteMode(false, false)
    vi.restoreAllMocks()
  })

  it('preserves upstream custom HTML and custom URL home precedence', () => {
    const htmlWrapper = mountSpatialHome({
      compact_home_enabled: true,
      home_content: '<section id="custom-home">Custom</section>'
    })
    expect(htmlWrapper.get('#custom-home').text()).toBe('Custom')
    expect(htmlWrapper.find('[data-testid="compact-home"]').exists()).toBe(false)

    const urlWrapper = mountSpatialHome({
      compact_home_enabled: true,
      home_content: 'https://example.com/custom-landing'
    })
    expect(urlWrapper.get('iframe').attributes('src')).toBe('https://example.com/custom-landing')
  })

  it('supports compact home routing for anonymous, user, and admin visitors', () => {
    expect(
      mountSpatialHome({ compact_home_enabled: true })
        .get('[data-testid="compact-home"]')
        .findComponent(RouterLinkStub)
        .props('to')
    ).toBe('/login')

    authStore.isAuthenticated = true
    expect(
      mountSpatialHome({ compact_home_enabled: true })
        .get('[data-testid="compact-home"]')
        .findComponent(RouterLinkStub)
        .props('to')
    ).toBe('/dashboard')

    authStore.isAdmin = true
    expect(
      mountSpatialHome({ compact_home_enabled: true })
        .get('[data-testid="compact-home"]')
        .findComponent(RouterLinkStub)
        .props('to')
    ).toBe('/admin/dashboard')
  })

  it('renders HUBU304Lidar non-commercial portal, copyable endpoint, guidelines, notice strip, and zero commercial links', async () => {
    const wrapper = mountSpatialHome({
      model_plaza_enabled: true,
      model_plaza_require_auth: false
    })

    const pageText = wrapper.text()
    expect(pageText).toContain('HUBU304Lidar')
    expect(pageText).not.toMatch(/课题组|Research Group|\bLab\b|按量计费|订阅转|畅用|套餐/)

    // No /key-usage links anywhere on the homepage
    const links = wrapper.findAllComponents(RouterLinkStub).map((link) => link.props('to'))
    expect(links).not.toContain('/key-usage')
    expect(links).toContain('/model-plaza')

    // Copyable normalized endpoint capsule
    expect(wrapper.get('[data-testid="home-endpoint-url"]').text()).toBe('https://hubu304.example.edu')
    await wrapper.get('[data-testid="home-copy-endpoint"]').trigger('click')
    await nextTick()
    expect(writeTextMock).toHaveBeenCalledWith('https://hubu304.example.edu')

    // Guidelines, Control Center, terminal showcase, contact info, and dismissible notice strip
    expect(wrapper.find('[data-testid="home-guidelines-sheet"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="liquid-glass-studio-trigger"]').exists()).toBe(true)
    expect(wrapper.find('.terminal-container').exists()).toBe(true)
    expect(wrapper.get('[data-testid="home-contact-info"]').text()).toContain('admin@hubu304.example.edu')

    expect(wrapper.find('[data-testid="home-notice-strip"]').exists()).toBe(true)
    await wrapper.get('[data-testid="home-notice-dismiss"]').trigger('click')
    await nextTick()
    expect(wrapper.find('[data-testid="home-notice-strip"]').exists()).toBe(false)
    expect(localStorage.getItem('hubu304lidar_home_notice_dismissed_v1')).toBe('1')
  })

  it('adapts closing portal description for authenticated members and blocks unsafe javascript: URLs', () => {
    authStore.isAuthenticated = true
    const wrapper = mountSpatialHome({
      doc_url: 'javascript:alert(1)',
      site_logo: 'javascript:alert(2)'
    })
    expect(wrapper.html()).not.toContain('javascript:')
    expect(wrapper.get('[data-testid="home-portal-description"]').text()).toContain('已登录 HUBU304Lidar')
  })
})
