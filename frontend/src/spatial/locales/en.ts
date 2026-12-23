const en = {
  badge: 'Optical Prism · Liquid Glass Gateway',
  liquidGlassTag: 'Liquid Glass',
  switchPalette: 'Switch optical color palette',
  layoutToSidebar: 'Switch to floating glass sidebar',
  layoutToIsland: 'Switch to floating island chrome',
  prism: {
    studioTag: 'Liquid Glass',
    oneKeyLabel: 'One Unified API Key',
    quickStartJump: 'Quick Start',
    quickStartTitle: 'One key, native protocols for every model',
    copyCommand: 'Copy',
    copied: 'Copied',
    protocolNative: 'Native Passthrough',
    streamingReady: 'SSE Streaming',
    promptCaching: 'Prompt Caching',
    sessionAffinity: 'Sticky Sessions',
    endpointLabel: 'Gateway Base URL',
    copyEndpoint: 'Copy URL',
    endpointCopied: 'Copied',
    openKeys: 'Manage API Keys',
    providerProtocols: {
      claude: '/v1/messages · Anthropic Native',
      gpt: '/v1/chat/completions · OpenAI',
      gemini: '/v1beta/models · Google AI',
      antigravity: '/antigravity/v1 · Smart Relay'
    },
    moreEcosystem: 'Also compatible with Grok, Kimi & more models',
    poolTitle: 'Upstream Pool Health',
    poolHealthy: 'Healthy',
    poolRatelimit: 'Rate Limited',
    poolOverload: 'Overload',
    poolError: 'Errors',
    poolCacheHit: 'Cache Read Share',
    poolHourlyUsers: 'Active / hr',
    poolManageAccounts: 'Accounts',
    poolOpenOps: 'Ops Monitor'
  },
  home: {
    defaultSubtitle: 'HUBU304Lidar Internal AI Model Gateway',
    internalBadge: 'HUBU304Lidar Internal',
    heroTitle: 'HUBU304Lidar AI Model Gateway',
    heroDescription:
      'Exclusively for HUBU304Lidar internal academic and engineering work—strictly non-commercial. Centralizes Claude, GPT, Gemini, and compatible model APIs for literature review, coding, and team collaboration.',
    memberLogin: 'Member Sign In',
    quickStartBtn: 'Quick Start',
    endpointCaption: 'HUBU304Lidar Gateway URL',
    notice: {
      badge: 'HUBU304Lidar Notice',
      message:
        'Internal non-commercial gateway for HUBU304Lidar members only. Keep personal API keys private and test prompts on small samples before batch runs.',
      action: 'Guidelines',
      dismiss: 'Dismiss notice'
    },
    tags: {
      internalResearch: 'HUBU304Lidar Non-Commercial',
      unifiedProtocol: 'Native Multi-Model APIs',
      memberQuota: 'Per-Member Auth & Quotas'
    },
    routing: {
      title: 'Available Models & Quick Integration',
      description:
        'Select a model family below to copy ready-to-run cURL commands, Python SDK snippets, or CLI env vars for HUBU304Lidar',
      oneKeyLabel: 'HUBU304Lidar Unified API Key',
      statusReady: 'Available',
      keyPlaceholder: 'sk-hubu304-••••••••',
      formatAriaLabel: 'Switch code snippet format',
      formatCurl: 'cURL',
      formatPython: 'Python',
      formatEnv: 'CLI / Env',
      copyPython: 'Copy Code',
      copyEnv: 'Copy Env'
    },
    onboarding: {
      eyebrow: 'MEMBER WORKFLOW',
      title: 'Getting Started for HUBU304Lidar Members',
      description:
        'Three steps to sign in, generate a personal API key, and connect your daily development tools',
      steps: {
        accountTitle: 'Internal Account',
        accountDescClosed:
          'Public registration is disabled. Sign in with the internal account provisioned by the HUBU304Lidar administrator.',
        accountDescOpen:
          'Sign in or register with an approved HUBU304Lidar email to access your personal workspace.',
        keyTitle: 'Create Personal API Key',
        keyDesc:
          'Generate separate keys in the API Keys page for papers, experiment scripts, or IDEs to track token usage cleanly.',
        connectTitle: 'Connect Development Tools',
        connectDesc:
          'Configure the HUBU304Lidar gateway URL and your personal key in Claude Code, Codex, Cursor, Python scripts, or chat clients.'
      }
    },
    guidelines: {
      title: 'HUBU304Lidar Internal Usage Guidelines',
      subtitle:
        'Please help keep shared HUBU304Lidar compute reliable and academic data safe',
      badge: 'NON-COMMERCIAL',
      items: {
        nonCommercial: {
          title: 'HUBU304Lidar Internal Only',
          desc: 'Operated strictly as shared HUBU304Lidar infrastructure for academic studies, engineering, and teaching—no commercial use or external access.'
        },
        keySecurity: {
          title: 'Protect Your API Keys',
          desc: 'Keys are bound to individual member accounts. Do not share keys outside HUBU304Lidar or commit them to public repositories.'
        },
        fairQuota: {
          title: 'Fair Shared Compute',
          desc: 'Upstream channels are maintained for HUBU304Lidar with rate and quota guards. Test prompts on small samples before batch runs.'
        },
        dataCompliance: {
          title: 'Data Safety & Integrity',
          desc: 'Do not send confidential or sensitive data to external cloud APIs, and follow academic integrity standards in writing and code.'
        }
      }
    },
    portal: {
      eyebrow: 'HUBU304LIDAR MEMBER PORTAL',
      title: 'Open HUBU304Lidar AI Workspace',
      descriptionAuthed:
        'You are signed in to the HUBU304Lidar workspace. Open the dashboard to manage personal API keys, request logs, and quotas.',
      descriptionClosed:
        'Sign in to manage personal API keys, request logs, and quotas. Contact the HUBU304Lidar administrator for account onboarding or quota adjustments.',
      descriptionOpen:
        'Sign in or register an internal HUBU304Lidar account to manage personal API keys, request logs, and quota usage.',
      contactPrefix: 'HUBU304Lidar Admin Contact'
    },
    auth: {
      eyebrow: 'HUBU304Lidar Internal AI Gateway'
    },
    footer: {
      internalNotice: 'HUBU304Lidar Internal Academic Use · Non-Commercial'
    }
  },
  dashboard: {
    range24h: '24H',
    range7d: '7D',
    range30d: '30D',
    quickRangeAria: 'Quick time range',
    granularityAria: 'Time granularity',
    metricAria: 'Usage trend metric',
    distributionViewAria: 'Model distribution view',
    viewChart: 'Chart',
    viewBars: 'Breakdown',
    topModelsShare: 'Top Models Share',
    topUsersShare: 'Top Spenders Share',
    modelMixHint: 'Share of selected window volume',
    userMixHint: 'Select a user bar to inspect usage logs',
    meanLatency: 'Mean latency',
    tokensPerMin: 'tokens / min',
    requestsShort: 'req',
    tokensShort: 'tok',
    noTelemetrySignal: 'NO TELEMETRY SIGNAL',
    noModelShare: 'No model usage in this window',
    noUserRanking: 'No spending activity in this window',
    platformShareTitle: 'Platform Spend Share',
    poolOnline: 'Online',
    poolDegraded: 'Degraded',
    poolCritical: 'Alert',
    poolEmpty: 'No Accounts'
  },
  nav: {
    primaryNav: 'Primary navigation',
    dockNav: 'Quick dock',
    overview: 'Overview',
    compute: 'Compute',
    commerce: 'Users & Billing',
    telemetry: 'Telemetry',
    systemSpace: 'System',
    workspace: 'Workspace',
    services: 'Services',
    systemCore: 'System Core',
    nodesUnit: 'items',
    megaCloseHint: 'Esc to close',
    userMenuLabel: 'Account menu',
    languageLabel: 'Language'
  },
  cmd: {
    title: 'Command Palette',
    openHint: 'Open command palette (⌘K)',
    quickJump: 'Quick Jump',
    placeholder: 'Search pages, glass materials, palettes, or actions...',
    empty: 'No matching routes or commands',
    groupRoutes: 'Navigation',
    groupActions: 'Liquid Glass & Appearance',
    groupGlass: 'Glass Optics',
    groupPalettes: 'Optical Palettes',
    navigate: 'Navigate',
    select: 'Open',
    resultsCount: '{count} results',
    clearSearch: 'Clear search',
    closeHint: 'Close',
    shortcutHint: 'Toggle palette'
  },
  toast: {
    viewportLabel: 'Notifications',
    close: 'Dismiss notification',
    moreQueued: '+{count} more queued',
    types: {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Notice'
    }
  },
  cockpit: {
    telemetryStream: 'GATEWAY TELEMETRY // LIVE OVERVIEW'
  },
  themes: {
    glacier: 'Tahoe Glacier · Crystal',
    astral: 'Obsidian Iris · Indigo',
    magma: 'Desert Titanium · Amber',
    prism: 'Aurora Opal · Emerald'
  },
  glass: {
    studioTitle: 'Liquid Glass Optics',
    studioHint: 'Tune refraction material, palette & workspace shell',
    openStudio: 'Open Liquid Glass Control Center',
    materialLabel: 'Glass Material',
    paletteLabel: 'Optical Atmosphere',
    appearanceLabel: 'Appearance',
    workspaceLabel: 'Workspace Layout',
    lidarLabel: 'Optical Aura',
    dockLabel: 'Bottom Quick Dock',
    light: 'Light',
    dark: 'Dark',
    islandMode: 'Island',
    sidebarMode: 'Sidebar',
    on: 'On',
    off: 'Off',
    refractionActive: 'Snell SVG Refraction Active',
    refractionFallback: 'Fresnel Specular Optics',
    liteShort: 'Lite',
    liteLabel: 'Lite Performance Mode',
    liteDesc: 'Disable blur & motion for an ultra-crisp zero-overhead flat UI',
    liteEnableHint: 'Enable Lite Mode (disable glass blur & animations)',
    liteDisableHint: 'Disable Lite Mode (restore Apple Liquid Glass)',
    liteActiveStatus: 'Lite Flat Mode Active · Zero Blur / Zero Overhead',
    modes: {
      clear: 'Clear',
      clearDesc: 'Crystal refraction',
      regular: 'Regular',
      regularDesc: 'High-contrast frost',
      prism: 'Prism',
      prismDesc: 'RGB dispersion'
    }
  },
  toggleAmbientOn: 'Disable optical aura backdrop',
  toggleAmbientOff: 'Enable optical aura backdrop'
} as const

export default en
