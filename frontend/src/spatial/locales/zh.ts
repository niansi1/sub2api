const zh = {
  badge: '3D 点云语义分割 · LiDAR',
  liquidGlassTag: '液态玻璃 OS',
  pointsUnit: '点',
  scanLive: '实时扫描',
  boxesOn: '3D 检出框 · 开',
  boxesOff: '3D 检出框 · 关',
  switchPalette: '切换光学配色风格',
  inspectorTitle: '点云语义分层检视器',
  metricReturns: '点云实时回波',
  metricSemantics: '语义分割类别',
  metricProbe: '空间探针 / 网关',
  probeHint: '移动鼠标探测点云',
  layoutToSidebar: '切换为经典液态玻璃侧栏',
  layoutToDock: '切换为悬浮导航岛 + 底部坞',
  layoutToIsland: '切换为顶部分组液态玻璃岛',
  nav: {
    primaryNav: '空间主导航',
    dockNav: '空间底部快捷坞',
    overview: '总览',
    compute: '算力通道',
    commerce: '用户账务',
    telemetry: '观测风控',
    systemSpace: '系统与空间',
    workspace: '工作台',
    services: '服务与配置',
    systemCore: '系统核心',
    nodesUnit: '项入口'
  },
  cmd: {
    title: '空间命令面板',
    openHint: '打开快捷命令面板 (⌘K)',
    quickJump: '快速跳转',
    placeholder: '搜索页面、液态玻璃材质、光学主题或操作...',
    empty: '未找到匹配的页面或命令',
    groupRoutes: '导航入口',
    groupActions: '液态玻璃与空间控制',
    navigate: '选择',
    select: '进入'
  },
  cockpit: {
    telemetryStream: 'GATEWAY TELEMETRY // 实时遥测流'
  },
  themes: {
    astral: '星曜靛紫 · 等离子点云',
    glacier: '极光冰川 · Tahoe 蔚蓝',
    magma: '熔岩琥珀 · 热力点云',
    prism: '流光翡翠 · 极光折射'
  },
  glass: {
    studioTitle: '液态玻璃光学中心',
    studioHint: '实时调节玻璃材质、色散折射与空间舞台',
    openStudio: '打开液态玻璃控制中心',
    materialLabel: '液态玻璃材质',
    paletteLabel: '光学氛围色系',
    appearanceLabel: '明暗外观',
    workspaceLabel: '空间布局',
    lidarLabel: '3D 点云背景',
    dockLabel: '底部悬浮玻璃坞',
    light: '浅色',
    dark: '深色',
    islandMode: '悬浮岛',
    sidebarMode: '侧边栏',
    on: '开启',
    off: '关闭',
    refractionActive: 'Snell SVG 光学折射已激活',
    refractionFallback: 'Fresnel 菲涅尔光学高光',
    liteShort: '极简',
    liteLabel: '极简流畅模式',
    liteDesc: '关闭液态玻璃、模糊与 3D 动效，极致顺滑',
    liteEnableHint: '开启极简模式（关闭液态玻璃与动效，提升流畅度）',
    liteDisableHint: '关闭极简模式（恢复液态玻璃与点云特效）',
    liteActiveStatus: '极简模式已开启 · 零模糊 / 零动效',
    liteStandbyTitle: '3D 点云已暂停（极简模式）',
    liteStandbyDesc: '已关闭实时点云渲染与玻璃模糊以降低显卡开销',
    liteResumeBtn: '恢复特效',
    modes: {
      clear: '晶透',
      clearDesc: '液态折射通透',
      regular: '柔雾',
      regularDesc: '自适应可读性',
      prism: '棱镜',
      prismDesc: 'RGB 色散流光'
    }
  },
  toggleAmbientOn: '关闭点云背景特效',
  toggleAmbientOff: '开启点云背景特效',
  classes: {
    all: '全部类别',
    ground: '地面',
    road: '道路',
    building: '建筑',
    vegetation: '植被',
    vehicle: '车辆'
  },
  modes: {
    semantic: '语义分类',
    elevation: '高程着色',
    intensity: '反射强度'
  }
} as const

export default zh
