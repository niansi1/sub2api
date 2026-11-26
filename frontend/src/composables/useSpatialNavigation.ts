import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAdminSettingsStore, useAppStore, useAuthStore } from '@/stores'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import { resolveSiteBillingMode } from '@/utils/siteBillingMode'
import { useBatchImageAccess } from '@/composables/useBatchImageAccess'

export interface SpatialNavLink {
  path: string
  label: string
  domainId: string
  domainLabel: string
  iconName: string
  iconSvg?: string
  section?: 'primary' | 'personal'
  keywords?: string
}

export interface SpatialNavDomain {
  id: string
  code: string
  label: string
  iconName: string
  /** If directPath is set and items.length <= 1, clicking navigates directly */
  directPath?: string
  items: SpatialNavLink[]
  secondaryTitle?: string
  secondaryItems?: SpatialNavLink[]
}

const commandPaletteOpen = ref(false)

export function useCommandPalette() {
  function openCommandPalette() {
    commandPaletteOpen.value = true
  }
  function closeCommandPalette() {
    commandPaletteOpen.value = false
  }
  function toggleCommandPalette() {
    commandPaletteOpen.value = !commandPaletteOpen.value
  }
  return {
    commandPaletteOpen,
    openCommandPalette,
    closeCommandPalette,
    toggleCommandPalette
  }
}

export function useSpatialNavigation() {
  const route = useRoute()
  const { t } = useI18n()
  const appStore = useAppStore()
  const authStore = useAuthStore()
  const adminSettingsStore = useAdminSettingsStore()
  const { canUseBatchImage, refreshBatchImageAccess } = useBatchImageAccess()

  const isAdmin = computed(() => authStore.isAdmin)
  const isSimple = computed(() => authStore.isSimpleMode)

  const purchaseNavLabel = computed(() => {
    switch (resolveSiteBillingMode(appStore.cachedPublicSettings)) {
      case 'recharge_only':
        return t('nav.recharge')
      case 'subscription_only':
        return t('nav.subscribe')
      default:
        return t('nav.buySubscription')
    }
  })

  const customMenuItemsForUser = computed(() => {
    const items = appStore.cachedPublicSettings?.custom_menu_items ?? []
    return items
      .filter((item) => item.visibility === 'user')
      .sort((a, b) => a.sort_order - b.sort_order)
  })

  const customMenuItemsForAdmin = computed(() => {
    return adminSettingsStore.customMenuItems
      .filter((item) => item.visibility === 'admin')
      .sort((a, b) => a.sort_order - b.sort_order)
  })

  function flagOn(flag: (typeof FeatureFlags)[keyof typeof FeatureFlags]): boolean {
    return isFeatureFlagEnabled(flag)
  }

  function buildSelfItems(withDashboard: boolean, domainId: string, domainLabel: string): SpatialNavLink[] {
    const list: SpatialNavLink[] = []
    if (withDashboard) {
      list.push({
        path: '/dashboard',
        label: t('nav.dashboard'),
        domainId,
        domainLabel,
        iconName: 'grid',
        section: 'personal',
        keywords: 'dashboard home overview 仪表盘 概览 工作台'
      })
    }
    list.push({
      path: '/keys',
      label: t('nav.apiKeys'),
      domainId,
      domainLabel,
      iconName: 'key',
      section: 'personal',
      keywords: 'api keys token secret 密钥'
    })
    if (!isSimple.value && canUseBatchImage.value) {
      list.push({
        path: '/batch-image',
        label: t('nav.batchImage'),
        domainId,
        domainLabel,
        iconName: 'sparkles',
        section: 'personal',
        keywords: 'batch image 生图'
      })
    }
    if (!isSimple.value) {
      list.push({
        path: '/usage',
        label: t('nav.usage'),
        domainId,
        domainLabel,
        iconName: 'chart',
        section: 'personal',
        keywords: 'personal usage logs 我的用量 使用记录'
      })
    }
    if (!isSimple.value && flagOn(FeatureFlags.availableChannels)) {
      list.push({
        path: '/available-channels',
        label: t('nav.availableChannels'),
        domainId,
        domainLabel,
        iconName: 'server',
        section: 'personal',
        keywords: 'available channels 可用渠道'
      })
    }
    if (flagOn(FeatureFlags.channelMonitor)) {
      list.push({
        path: '/monitor',
        label: t('nav.channelStatus'),
        domainId,
        domainLabel,
        iconName: 'chart',
        section: 'personal',
        keywords: 'monitor status 渠道状态 监控'
      })
    }
    if (!isSimple.value && flagOn(FeatureFlags.subscription)) {
      list.push({
        path: '/subscriptions',
        label: t('nav.mySubscriptions'),
        domainId,
        domainLabel,
        iconName: 'creditCard',
        section: 'personal',
        keywords: 'subscriptions 订阅'
      })
    }
    if (!isSimple.value && flagOn(FeatureFlags.payment)) {
      list.push({
        path: '/purchase',
        label: purchaseNavLabel.value,
        domainId,
        domainLabel,
        iconName: 'dollar',
        section: 'personal',
        keywords: 'recharge purchase subscribe 充值 购买 订阅'
      })
      list.push({
        path: '/orders',
        label: t('nav.myOrders'),
        domainId,
        domainLabel,
        iconName: 'document',
        section: 'personal',
        keywords: 'orders 我的订单'
      })
    }
    if (!isSimple.value && flagOn(FeatureFlags.redeem)) {
      list.push({
        path: '/redeem',
        label: t('nav.redeem'),
        domainId,
        domainLabel,
        iconName: 'gift',
        section: 'personal',
        keywords: 'redeem 卡密 兑换'
      })
    }
    if (!isSimple.value && flagOn(FeatureFlags.affiliate)) {
      list.push({
        path: '/affiliate',
        label: t('nav.affiliate'),
        domainId,
        domainLabel,
        iconName: 'users',
        section: 'personal',
        keywords: 'affiliate invite 邀请 推广'
      })
    }
    list.push({
      path: '/profile',
      label: t('nav.profile'),
      domainId,
      domainLabel,
      iconName: 'user',
      section: 'personal',
      keywords: 'profile account settings 个人资料 密码'
    })
    if (flagOn(FeatureFlags.mcp)) {
      list.push({
        path: '/settings/mcp',
        label: t('mcp.title'),
        domainId,
        domainLabel,
        iconName: 'cube',
        section: 'personal',
        keywords: 'mcp model context protocol'
      })
    }
    for (const cm of customMenuItemsForUser.value) {
      list.push({
        path: `/custom/${cm.id}`,
        label: cm.label,
        domainId,
        domainLabel,
        iconName: 'link',
        iconSvg: cm.icon_svg,
        section: 'personal'
      })
    }
    return list
  }

  const navDomains = computed<SpatialNavDomain[]>(() => {
    if (isAdmin.value) {
      const domains: SpatialNavDomain[] = []

      // 01 · Overview (Direct click -> /admin/dashboard)
      const overviewLabel = t('home.lidar.nav.overview')
      const overviewItems: SpatialNavLink[] = [
        {
          path: '/admin/dashboard',
          label: t('nav.dashboard'),
          domainId: 'overview',
          domainLabel: overviewLabel,
          iconName: 'grid',
          section: 'primary',
          keywords: 'admin dashboard command overview 仪表盘 控制台 总览'
        }
      ]
      if (adminSettingsStore.opsMonitoringEnabled) {
        overviewItems.push({
          path: '/admin/ops',
          label: t('nav.ops'),
          domainId: 'overview',
          domainLabel: overviewLabel,
          iconName: 'bolt',
          section: 'primary',
          keywords: 'ops monitoring alerts 运维监控 告警'
        })
      }
      domains.push({
        id: 'overview',
        code: '01',
        label: overviewLabel,
        iconName: 'grid',
        directPath: '/admin/dashboard',
        items: overviewItems
      })

      // 02 · Compute & Routing (Accounts, Groups, Channels, Proxies, Plugins)
      const computeLabel = t('home.lidar.nav.compute')
      const computeItems: SpatialNavLink[] = [
        {
          path: '/admin/accounts',
          label: t('nav.accounts'),
          domainId: 'compute',
          domainLabel: computeLabel,
          iconName: 'server',
          section: 'primary',
          keywords: 'accounts upstream claude openai gemini 账号管理 上游'
        },
        {
          path: '/admin/groups',
          label: t('nav.groups'),
          domainId: 'compute',
          domainLabel: computeLabel,
          iconName: 'database',
          section: 'primary',
          keywords: 'groups pricing rate 分组管理 定价'
        }
      ]
      if (!isSimple.value) {
        computeItems.push({
          path: '/admin/channels/pricing',
          label: t('nav.channelPricing'),
          domainId: 'compute',
          domainLabel: computeLabel,
          iconName: 'dollar',
          section: 'primary',
          keywords: 'channel pricing model 渠道定价 模型'
        })
        if (flagOn(FeatureFlags.channelMonitor)) {
          computeItems.push({
            path: '/admin/channels/monitor',
            label: t('nav.channelMonitor'),
            domainId: 'compute',
            domainLabel: computeLabel,
            iconName: 'chart',
            section: 'primary',
            keywords: 'channel monitor health 渠道监控'
          })
        }
      }
      computeItems.push({
        path: '/admin/proxies',
        label: t('nav.proxies'),
        domainId: 'compute',
        domainLabel: computeLabel,
        iconName: 'globe',
        section: 'primary',
        keywords: 'proxies ip network 代理 IP管理'
      })
      if (flagOn(FeatureFlags.pluginManagement)) {
        computeItems.push({
          path: '/admin/plugins',
          label: t('nav.plugins'),
          domainId: 'compute',
          domainLabel: computeLabel,
          iconName: 'cube',
          section: 'primary',
          keywords: 'plugins extensions 插件管理'
        })
      }
      domains.push({
        id: 'compute',
        code: '02',
        label: computeLabel,
        iconName: 'server',
        items: computeItems
      })

      // 03 · Users & Commerce (Users, Subscriptions, Orders, Redeem, Promo, Affiliates, Announcements)
      const commerceLabel = t('home.lidar.nav.commerce')
      const commerceItems: SpatialNavLink[] = []
      if (!isSimple.value) {
        commerceItems.push({
          path: '/admin/users',
          label: t('nav.users'),
          domainId: 'commerce',
          domainLabel: commerceLabel,
          iconName: 'users',
          section: 'primary',
          keywords: 'users members 成员 用户管理'
        })
        if (flagOn(FeatureFlags.subscription)) {
          commerceItems.push({
            path: '/admin/subscriptions',
            label: t('nav.subscriptions'),
            domainId: 'commerce',
            domainLabel: commerceLabel,
            iconName: 'creditCard',
            section: 'primary',
            keywords: 'subscriptions plans 订阅管理'
          })
        }
        if (adminSettingsStore.paymentEnabled) {
          commerceItems.push(
            {
              path: '/admin/orders/dashboard',
              label: t('nav.paymentDashboard'),
              domainId: 'commerce',
              domainLabel: commerceLabel,
              iconName: 'chart',
              section: 'primary',
              keywords: 'payment dashboard revenue 支付概览'
            },
            {
              path: '/admin/orders',
              label: t('nav.orderManagement'),
              domainId: 'commerce',
              domainLabel: commerceLabel,
              iconName: 'document',
              section: 'primary',
              keywords: 'orders 订单管理'
            },
            {
              path: '/admin/orders/plans',
              label: t('nav.paymentPlans'),
              domainId: 'commerce',
              domainLabel: commerceLabel,
              iconName: 'creditCard',
              section: 'primary',
              keywords: 'payment plans 套餐管理'
            }
          )
        }
        if (flagOn(FeatureFlags.redeem)) {
          commerceItems.push({
            path: '/admin/redeem',
            label: t('nav.redeemCodes'),
            domainId: 'commerce',
            domainLabel: commerceLabel,
            iconName: 'gift',
            section: 'primary',
            keywords: 'redeem codes 卡密 兑换码'
          })
        }
        if (flagOn(FeatureFlags.promoCodes)) {
          commerceItems.push({
            path: '/admin/promo-codes',
            label: t('nav.promoCodes'),
            domainId: 'commerce',
            domainLabel: commerceLabel,
            iconName: 'sparkles',
            section: 'primary',
            keywords: 'promo codes 优惠码'
          })
        }
        if (flagOn(FeatureFlags.affiliate)) {
          commerceItems.push(
            {
              path: '/admin/affiliates/invites',
              label: t('nav.affiliateInviteRecords'),
              domainId: 'commerce',
              domainLabel: commerceLabel,
              iconName: 'users',
              section: 'primary',
              keywords: 'affiliate invites 推广邀请'
            },
            {
              path: '/admin/affiliates/rebates',
              label: t('nav.affiliateRebateRecords'),
              domainId: 'commerce',
              domainLabel: commerceLabel,
              iconName: 'dollar',
              section: 'primary',
              keywords: 'affiliate rebates 返佣记录'
            },
            {
              path: '/admin/affiliates/transfers',
              label: t('nav.affiliateTransferRecords'),
              domainId: 'commerce',
              domainLabel: commerceLabel,
              iconName: 'creditCard',
              section: 'primary',
              keywords: 'affiliate transfers 提现记录'
            }
          )
        }
      }
      commerceItems.push({
        path: '/admin/announcements',
        label: t('nav.announcements'),
        domainId: 'commerce',
        domainLabel: commerceLabel,
        iconName: 'bell',
        section: 'primary',
        keywords: 'announcements notice 公告管理'
      })
      domains.push({
        id: 'commerce',
        code: '03',
        label: commerceLabel,
        iconName: 'users',
        items: commerceItems
      })

      // 04 · Telemetry & Security (Usage, Ops, Risk Control, Prompt Audit, Audit Logs)
      const telemetryLabel = t('home.lidar.nav.telemetry')
      const telemetryItems: SpatialNavLink[] = [
        {
          path: '/admin/usage',
          label: t('nav.usage'),
          domainId: 'telemetry',
          domainLabel: telemetryLabel,
          iconName: 'chart',
          section: 'primary',
          keywords: 'usage logs tokens cost 使用记录 消费日志'
        }
      ]
      if (adminSettingsStore.opsMonitoringEnabled) {
        telemetryItems.push({
          path: '/admin/ops',
          label: t('nav.ops'),
          domainId: 'telemetry',
          domainLabel: telemetryLabel,
          iconName: 'bolt',
          section: 'primary',
          keywords: 'ops monitoring 运维监控 错误日志'
        })
      }
      if (flagOn(FeatureFlags.riskControl)) {
        telemetryItems.push(
          {
            path: '/admin/risk-control',
            label: t('nav.contentModeration'),
            domainId: 'telemetry',
            domainLabel: telemetryLabel,
            iconName: 'shield',
            section: 'primary',
            keywords: 'risk control moderation 风控 内容审查'
          },
          {
            path: '/admin/prompt-audit',
            label: t('nav.promptAudit'),
            domainId: 'telemetry',
            domainLabel: telemetryLabel,
            iconName: 'shield',
            section: 'primary',
            keywords: 'prompt audit 提示词审计'
          }
        )
      }
      if (!isSimple.value) {
        telemetryItems.push({
          path: '/admin/audit-logs',
          label: t('nav.auditLogs'),
          domainId: 'telemetry',
          domainLabel: telemetryLabel,
          iconName: 'shield',
          section: 'primary',
          keywords: 'audit logs 操作日志 审计'
        })
      }
      domains.push({
        id: 'telemetry',
        code: '04',
        label: telemetryLabel,
        iconName: 'chart',
        items: telemetryItems
      })

      // 05 · System & Personal Space (Split cleanly so admin vs personal never collide!)
      const systemLabel = t('home.lidar.nav.systemSpace')
      const systemPrimary: SpatialNavLink[] = [
        {
          path: '/admin/settings',
          label: t('nav.settings'),
          domainId: 'system',
          domainLabel: systemLabel,
          iconName: 'cog',
          section: 'primary',
          keywords: 'settings config system 系统设置 站点配置'
        }
      ]
      if (isSimple.value) {
        systemPrimary.push({
          path: '/keys',
          label: t('nav.apiKeys'),
          domainId: 'system',
          domainLabel: systemLabel,
          iconName: 'key',
          section: 'primary',
          keywords: 'api keys 密钥'
        })
        if (flagOn(FeatureFlags.mcp)) {
          systemPrimary.push({
            path: '/settings/mcp',
            label: t('mcp.title'),
            domainId: 'system',
            domainLabel: systemLabel,
            iconName: 'cube',
            section: 'primary'
          })
        }
      }
      for (const cm of customMenuItemsForAdmin.value) {
        systemPrimary.push({
          path: `/custom/${cm.id}`,
          label: cm.label,
          domainId: 'system',
          domainLabel: systemLabel,
          iconName: 'link',
          iconSvg: cm.icon_svg,
          section: 'primary'
        })
      }
      const personalItems = isSimple.value ? [] : buildSelfItems(false, 'system', t('nav.myAccount'))
      domains.push({
        id: 'system',
        code: '05',
        label: systemLabel,
        iconName: 'cog',
        items: systemPrimary,
        secondaryTitle: personalItems.length > 0 ? t('nav.myAccount') : undefined,
        secondaryItems: personalItems
      })

      return domains
    }

    // Regular User Navigation Domains (4 sleek direct/grouped pills)
    if (appStore.backendModeEnabled) return []

    const selfItems = buildSelfItems(true, 'workspace', t('home.lidar.nav.workspace'))
    const primaryPaths = new Set(['/dashboard', '/keys', '/usage'])
    const userDomains: SpatialNavDomain[] = []

    const dash = selfItems.find((i) => i.path === '/dashboard')
    if (dash) {
      userDomains.push({
        id: 'u-dashboard',
        code: '01',
        label: dash.label,
        iconName: 'grid',
        directPath: '/dashboard',
        items: [dash]
      })
    }
    const keys = selfItems.find((i) => i.path === '/keys')
    if (keys) {
      userDomains.push({
        id: 'u-keys',
        code: '02',
        label: keys.label,
        iconName: 'key',
        directPath: '/keys',
        items: [keys]
      })
    }
    const usage = selfItems.find((i) => i.path === '/usage')
    if (usage) {
      userDomains.push({
        id: 'u-usage',
        code: '03',
        label: usage.label,
        iconName: 'chart',
        directPath: '/usage',
        items: [usage]
      })
    }
    const moreItems = selfItems.filter((i) => !primaryPaths.has(i.path))
    if (moreItems.length > 0) {
      const moreLabel = t('home.lidar.nav.services')
      userDomains.push({
        id: 'u-services',
        code: '04',
        label: moreLabel,
        iconName: 'sparkles',
        items: moreItems.map((m) => ({ ...m, domainLabel: moreLabel }))
      })
    }
    return userDomains
  })

  const flatNavItems = computed<SpatialNavLink[]>(() => {
    const seen = new Set<string>()
    const result: SpatialNavLink[] = []
    for (const d of navDomains.value) {
      for (const item of [...d.items, ...(d.secondaryItems ?? [])]) {
        if (seen.has(item.path)) continue
        seen.add(item.path)
        result.push(item)
      }
    }
    if (flagOn(FeatureFlags.modelPlaza) && !seen.has('/model-plaza')) {
      result.push({
        path: '/model-plaza',
        label: t('nav.modelPlaza'),
        domainId: 'overview',
        domainLabel: t('home.lidar.nav.overview'),
        iconName: 'grid',
        keywords: 'model plaza pricing 模型广场 价格'
      })
    }
    return result
  })

  function isPathActive(path: string): boolean {
    if (path === '/admin/orders' && route.path !== '/admin/orders') return false
    return route.path === path || route.path.startsWith(path + '/')
  }

  function isDomainActive(domain: SpatialNavDomain): boolean {
    const all = [...domain.items, ...(domain.secondaryItems ?? [])]
    return all.some((i) => isPathActive(i.path))
  }

  const activeDomain = computed(() => navDomains.value.find((d) => isDomainActive(d)) ?? null)

  const currentSectorTag = computed(() => {
    const segs = route.path
      .split('/')
      .filter(Boolean)
      .slice(0, 3)
      .map((s) => s.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))
    if (!segs.length) return 'SECTOR // ROOT'
    return `SECTOR // ${segs.join(' · ')}`
  })

  watch(
    isAdmin,
    (v) => {
      if (v) adminSettingsStore.fetch()
    },
    { immediate: true }
  )

  onMounted(() => {
    void refreshBatchImageAccess()
    if (isAdmin.value) {
      adminSettingsStore.fetch()
    }
  })

  return {
    isAdmin,
    navDomains,
    flatNavItems,
    activeDomain,
    currentSectorTag,
    isPathActive,
    isDomainActive
  }
}
