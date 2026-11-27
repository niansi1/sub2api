import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import SpatialHomeView from '../overrides/views/HomeView.vue'

const { appStore, authStore } = vi.hoisted(() => ({
  appStore: {
    cachedPublicSettings: {} as Record<string, unknown>,
    siteName: 'Spatial Gateway',
    siteLogo: '',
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
    useI18n: () => ({ t: (key: string) => key, locale: { value: 'en' } })
  }
})

function mountSpatialHome(settings: Record<string, unknown> = {}) {
  appStore.cachedPublicSettings = {
    site_name: 'Spatial Gateway',
    site_subtitle: 'Liquid Glass AI Routing',
    ...settings
  }

  return mount(SpatialHomeView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
        LocaleSwitcher: { template: '<div data-testid="locale-switcher" />' },
        Icon: { template: '<span data-testid="icon" />' },
        LidarPointCloudCanvas: { template: '<canvas data-testid="lidar-canvas" />' }
      }
    }
  })
}

describe('SpatialHomeView (Liquid Glass overlay)', () => {
  beforeEach(() => {
    authStore.isAuthenticated = false
    authStore.isAdmin = false
    authStore.user = null
    authStore.checkAuth.mockClear()
    appStore.fetchPublicSettings.mockClear()
    localStorage.clear()
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false } as MediaQueryList)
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

  it('renders Liquid Glass Control Center, terminal container, and model plaza link in default mode', () => {
    const wrapper = mountSpatialHome({
      model_plaza_enabled: true,
      model_plaza_require_auth: false
    })

    expect(wrapper.find('.terminal-container').exists()).toBe(true)
    expect(wrapper.find('[data-testid="liquid-glass-studio-trigger"]').exists()).toBe(true)
    expect(
      wrapper
        .findAllComponents(RouterLinkStub)
        .some((link) => link.props('to') === '/model-plaza')
    ).toBe(true)
  })

  it('blocks unsafe javascript: URLs in doc_url and site_logo', () => {
    const wrapper = mountSpatialHome({
      doc_url: 'javascript:alert(1)',
      site_logo: 'javascript:alert(2)'
    })
    expect(wrapper.html()).not.toContain('javascript:')
  })
})
