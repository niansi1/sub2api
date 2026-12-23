const zh = {
  badge: '光学棱镜 · 液态玻璃网关',
  liquidGlassTag: '液态玻璃',
  switchPalette: '切换光学配色风格',
  layoutToSidebar: '切换为浮空液态玻璃侧栏',
  layoutToIsland: '切换为顶部分组液态玻璃岛',
  prism: {
    studioTag: 'Liquid Glass',
    oneKeyLabel: '统一 API 密钥',
    quickStartJump: '接入示例',
    quickStartTitle: '三行命令，直连主流模型协议',
    copyCommand: '复制命令',
    copied: '已复制',
    protocolNative: '原生协议透传',
    streamingReady: 'SSE 流式响应',
    promptCaching: '提示词缓存',
    sessionAffinity: '粘性会话保持',
    endpointLabel: '当前网关地址',
    copyEndpoint: '复制地址',
    endpointCopied: '地址已复制',
    openKeys: '管理 API 密钥',
    providerProtocols: {
      claude: '/v1/messages · 原生 Anthropic',
      gpt: '/v1/chat/completions · OpenAI',
      gemini: '/v1beta/models · Google AI',
      antigravity: '/antigravity/v1 · 智能聚合路由'
    },
    moreEcosystem: '同时支持 Grok、Kimi 及更多兼容模型',
    poolTitle: '上游号池光学健康度',
    poolHealthy: '健康可用',
    poolRatelimit: '限流冷却',
    poolOverload: '高载缓冲',
    poolError: '异常告警',
    poolCacheHit: '缓存读取占比',
    poolHourlyUsers: '本小时活跃',
    poolManageAccounts: '管理上游账号',
    poolOpenOps: '运维监控'
  },
  home: {
    defaultSubtitle: 'HUBU304Lidar 内部 AI 模型共享网关',
    internalBadge: 'HUBU304Lidar 内部自用',
    heroTitle: 'HUBU304Lidar AI 模型共享网关',
    heroDescription:
      '仅限 HUBU304Lidar 成员科研与开发自用，不涉及任何商业服务。统一汇聚 Claude、GPT、Gemini 等主流模型接口，助力论文研读、算法编码与日常学术协作。',
    memberLogin: '成员登录',
    quickStartBtn: '接入示例',
    endpointCaption: 'HUBU304Lidar 网关地址',
    notice: {
      badge: 'HUBU304Lidar 内部公告',
      message:
        '本网关仅限 HUBU304Lidar 成员科研与开发自用；请妥善保管个人密钥，批量实验前请先用小样本验证提示词。',
      action: '查看规范',
      dismiss: '关闭提示'
    },
    tags: {
      internalResearch: 'HUBU304Lidar 非商业科研自用',
      unifiedProtocol: '多模型原生协议',
      memberQuota: '成员独立配额与鉴权'
    },
    routing: {
      title: '已接入模型与调用示例',
      description:
        '点击下方模型切换对应协议，直接复制适配 HUBU304Lidar 网关的调用命令、Python SDK 或 CLI 环境变量',
      oneKeyLabel: 'HUBU304Lidar 统一 API 密钥',
      statusReady: '可用',
      keyPlaceholder: 'sk-hubu304-••••••••',
      formatAriaLabel: '切换代码示例格式',
      formatCurl: 'cURL',
      formatPython: 'Python',
      formatEnv: 'CLI / 环境变量',
      copyPython: '复制代码',
      copyEnv: '复制配置'
    },
    onboarding: {
      eyebrow: 'MEMBER WORKFLOW',
      title: 'HUBU304Lidar 成员使用流程',
      description: '三步完成内部账号登录、个人密钥创建与常用科研开发工具接入',
      steps: {
        accountTitle: '获取内部账号',
        accountDescClosed:
          '本站点未开放公开注册，由 HUBU304Lidar 管理员统一开通成员账号后，使用分配邮箱登录工作台。',
        accountDescOpen:
          '使用 HUBU304Lidar 许可的邮箱登录或注册内部账号，进入成员个人工作台。',
        keyTitle: '创建个人 API 密钥',
        keyDesc:
          '在控制台「API 密钥」页面按论文、实验脚本或 IDE 分别创建密钥，清晰掌握各项目用量。',
        connectTitle: '配置科研与开发工具',
        connectDesc:
          '将 HUBU304Lidar 网关地址与个人密钥填入 Claude Code、Codex、Cursor、Python 实验脚本或对话客户端即可调用。'
      }
    },
    guidelines: {
      title: 'HUBU304Lidar 内部使用规范',
      subtitle: '请共同维护 HUBU304Lidar 共享算力稳定性与科研数据安全',
      badge: '非商业用途',
      items: {
        nonCommercial: {
          title: '仅限 HUBU304Lidar 内部自用',
          desc: '本平台作为 HUBU304Lidar 内部共享基础设施运行，仅用于学术研究、代码开发与内部教学，不涉及任何商业用途或对外服务。'
        },
        keySecurity: {
          title: '妥善保管个人密钥',
          desc: 'API 密钥与个人账号一一对应，请勿分享给 HUBU304Lidar 外部人员，亦勿提交至公开 Git 仓库、开源代码或公开文档。'
        },
        fairQuota: {
          title: '合理使用共享额度',
          desc: '上游模型通道由 HUBU304Lidar 统一维护并配置速率与额度保护；批量跑实验或脚本前建议先用小样本验证提示词。'
        },
        dataCompliance: {
          title: '注意数据与学术合规',
          desc: '切勿向云端模型发送未公开涉密数据或敏感隐私信息；使用 AI 辅助科研写作与编码时请遵守学术规范。'
        }
      }
    },
    portal: {
      eyebrow: 'HUBU304LIDAR MEMBER PORTAL',
      title: '进入 HUBU304Lidar AI 工作台',
      descriptionAuthed:
        '您已登录 HUBU304Lidar 内部工作台，可直接前往控制台管理个人 API 密钥、查看调用记录与配额使用情况。',
      descriptionClosed:
        '登录管理个人 API 密钥、查看调用记录与实时配额；如需开通新成员账号或调整配额，请联系 HUBU304Lidar 管理员。',
      descriptionOpen:
        '登录或注册 HUBU304Lidar 内部账号，管理个人 API 密钥、查看调用记录与配额使用情况。',
      contactPrefix: '管理员联系'
    },
    auth: {
      eyebrow: 'HUBU304Lidar 内部 AI 网关'
    },
    footer: {
      internalNotice: 'HUBU304Lidar 内部科研自用 · 非商业服务'
    }
  },
  dashboard: {
    range24h: '24小时',
    range7d: '7天',
    range30d: '30天',
    quickRangeAria: '快捷时间范围',
    granularityAria: '时间粒度',
    metricAria: '用量趋势指标',
    distributionViewAria: '模型分布视图',
    viewChart: '图表',
    viewBars: '占比条',
    topModelsShare: '模型用量占比',
    topUsersShare: '高消耗用户占比',
    modelMixHint: '当前时间窗口内的各模型占比分布',
    userMixHint: '点击用户条目跳转对应明细日志',
    meanLatency: '平均耗时',
    tokensPerMin: 'tokens / 分钟',
    requestsShort: '次请求',
    tokensShort: 'tok',
    noTelemetrySignal: '暂无遥测信号',
    noModelShare: '当前窗口暂无模型调用记录',
    noUserRanking: '当前窗口暂无消费排行数据',
    platformShareTitle: '平台消费占比',
    poolOnline: '健康运行',
    poolDegraded: '轻度波动',
    poolCritical: '异常告警',
    poolEmpty: '暂无账号'
  },
  nav: {
    primaryNav: '空间主导航',
    dockNav: '底部液态玻璃快捷坞',
    overview: '总览',
    compute: '算力通道',
    commerce: '用户账务',
    telemetry: '观测风控',
    systemSpace: '系统空间',
    workspace: '工作台',
    services: '服务配置',
    systemCore: '系统核心',
    nodesUnit: '项入口',
    megaCloseHint: 'Esc 关闭',
    userMenuLabel: '账户菜单',
    languageLabel: '界面语言'
  },
  cmd: {
    title: '快捷命令面板',
    openHint: '打开快捷命令面板 (⌘K)',
    quickJump: '快速跳转',
    placeholder: '搜索页面、液态玻璃材质、光学色系或操作...',
    empty: '未找到匹配的页面或命令',
    groupRoutes: '导航入口',
    groupActions: '液态玻璃与外观控制',
    groupGlass: '液态玻璃材质',
    groupPalettes: '光学氛围色系',
    navigate: '选择',
    select: '进入',
    resultsCount: '{count} 项匹配',
    clearSearch: '清空搜索',
    closeHint: '关闭',
    shortcutHint: '呼出面板'
  },
  toast: {
    viewportLabel: '系统通知',
    close: '关闭通知',
    moreQueued: '另有 {count} 条通知排队中',
    types: {
      success: '操作成功',
      error: '错误提示',
      warning: '注意',
      info: '提示'
    }
  },
  cockpit: {
    telemetryStream: 'GATEWAY TELEMETRY // 实时流量总览'
  },
  themes: {
    glacier: '冰川棱镜 · Tahoe 晶蓝',
    astral: '曜石星芒 · 靛紫晶体',
    magma: '琥珀晨光 · 钛金暖光',
    prism: '极光翡翠 · 欧泊流光'
  },
  glass: {
    studioTitle: '液态玻璃光学中心',
    studioHint: '实时调节折射材质、光学氛围与工作台布局',
    openStudio: '打开液态玻璃控制中心',
    materialLabel: '液态玻璃材质',
    paletteLabel: '光学氛围色系',
    appearanceLabel: '明暗外观',
    workspaceLabel: '工作台布局',
    lidarLabel: '光学氛围光晕',
    dockLabel: '底部悬浮玻璃坞',
    light: '浅色',
    dark: '深色',
    islandMode: '悬浮岛',
    sidebarMode: '侧边栏',
    on: '开启',
    off: '关闭',
    refractionActive: 'Snell SVG 光学折射已激活',
    refractionFallback: 'Fresnel 菲涅尔高光折射',
    liteShort: '极简',
    liteLabel: '极简流畅模式',
    liteDesc: '关闭液态玻璃模糊与动效，切换至零开销极简平面界面',
    liteEnableHint: '开启极简模式（关闭玻璃模糊与动效，极致流畅）',
    liteDisableHint: '关闭极简模式（恢复 Apple 液态玻璃材质）',
    liteActiveStatus: '极简平面模式已开启 · 零模糊 / 零开销',
    modes: {
      clear: '晶透',
      clearDesc: '清澈透镜折射',
      regular: '柔雾',
      regularDesc: '高对比磨砂玻璃',
      prism: '棱镜',
      prismDesc: 'RGB 色散流光'
    }
  },
  toggleAmbientOn: '关闭光学氛围光晕',
  toggleAmbientOff: '开启光学氛围光晕'
} as const

export default zh
