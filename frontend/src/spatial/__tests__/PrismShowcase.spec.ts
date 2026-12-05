import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { nextTick } from 'vue'
import OpticalRoutingShowcase from '../components/OpticalRoutingShowcase.vue'
import GatewayConnectCard from '../components/GatewayConnectCard.vue'
import OpticalPoolHealthCard from '../components/OpticalPoolHealthCard.vue'
import AuthLayout from '../overrides/components/layout/AuthLayout.vue'
import type { DashboardStats } from '@/types'

const { mockPush, appStore } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  appStore: {
    siteName: 'Prism Gateway',
    siteLogo: '',
    apiBaseUrl: 'https://relay.example.com/',
    publicSettingsLoaded: true,
    cachedPublicSettings: {
      site_subtitle: 'One Key, Every Frontier Model',
      api_base_url: 'https://relay.example.com/'
    } as Record<string, unknown>,
    fetchPublicSettings: vi.fn()
  }
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush })
}))

vi.mock('@/stores', () => ({
  useAppStore: () => appStore
}))

vi.mock('vue-i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-i18n')>()
  return {
    ...actual,
    useI18n: () => ({ t: (key: string) => key, locale: { value: 'zh' } })
  }
})

describe('Luminal Prism Liquid Glass components', () => {
  const writeTextMock = vi.fn().mockResolvedValue(undefined)

  beforeEach(() => {
    mockPush.mockReset()
    writeTextMock.mockClear()
    appStore.fetchPublicSettings.mockClear()
    appStore.siteLogo = ''
    appStore.apiBaseUrl = 'https://relay.example.com/'
    appStore.cachedPublicSettings = {
      site_subtitle: 'One Key, Every Frontier Model',
      api_base_url: 'https://relay.example.com/'
    }
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true
    })
  })

  it('synchronizes provider cards with protocol QuickStart tabs and normalizes apiBaseUrl', async () => {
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
  })

  it('copies normalized gateway URL and navigates to API keys in GatewayConnectCard', async () => {
    const wrapper = mount(GatewayConnectCard, {
      global: {
        stubs: {
          Icon: { template: '<span />' }
        }
      }
    })

    expect(wrapper.get('[data-testid="gateway-endpoint-url"]').text()).toBe('https://relay.example.com')

    await wrapper.get('[data-testid="gateway-copy-endpoint"]').trigger('click')
    await nextTick()
    expect(writeTextMock).toHaveBeenCalledWith('https://relay.example.com')

    await wrapper.get('[data-testid="gateway-open-keys"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/keys')
  })

  it('computes pool health, cache read share, and handles zero-account boundaries safely', async () => {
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
      total_cache_creation_tokens: 0,
      total_cache_read_tokens: 3000,
      total_tokens: 4500,
      total_cost: 10,
      total_actual_cost: 8,
      total_account_cost: 7,
      today_requests: 10,
      today_input_tokens: 200,
      today_output_tokens: 100,
      today_cache_creation_tokens: 0,
      today_cache_read_tokens: 600,
      today_tokens: 900,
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
    expect(wrapper.get('[data-testid="pool-cache-hit-percent"]').text()).toBe('75%')

    await wrapper.get('[data-testid="pool-manage-accounts"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/admin/accounts')

    await wrapper.get('[data-testid="pool-open-ops"]').trigger('click')
    expect(mockPush).toHaveBeenCalledWith('/admin/ops')

    // Edge case: zero accounts and zero tokens must not produce NaN
    await wrapper.setProps({
      stats: {
        ...baseStats,
        total_accounts: 0,
        normal_accounts: 0,
        error_accounts: 0,
        ratelimit_accounts: 0,
        today_input_tokens: 0,
        today_cache_read_tokens: 0,
        total_input_tokens: 0,
        total_cache_read_tokens: 0
      }
    })
    await nextTick()
    expect(wrapper.get('[data-testid="pool-health-percent"]').text()).toBe('100%')
    expect(wrapper.get('[data-testid="pool-cache-hit-percent"]').text()).toBe('0%')
  })

  it('sanitizes siteLogo and removes legacy LiDAR ASPRS labels in AuthLayout', () => {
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
  })
})
