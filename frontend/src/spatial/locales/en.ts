const en = {
  badge: '3D Point Cloud Semantics · LiDAR',
  liquidGlassTag: 'Liquid Glass OS',
  pointsUnit: 'pts',
  scanLive: 'LIVE SCAN',
  boxesOn: '3D OBBs · ON',
  boxesOff: '3D OBBs · OFF',
  switchPalette: 'Switch optical color palette',
  inspectorTitle: 'Semantic Layer Inspector',
  metricReturns: 'Live Returns',
  metricSemantics: 'Semantic Layers',
  metricProbe: 'Spatial Probe',
  probeHint: 'Hover cloud to probe',
  layoutToSidebar: 'Switch to classic glass sidebar',
  layoutToDock: 'Switch to floating island + dock',
  layoutToIsland: 'Switch to floating island chrome',
  nav: {
    primaryNav: 'Spatial primary navigation',
    dockNav: 'Spatial quick dock',
    overview: 'Overview',
    compute: 'Compute',
    commerce: 'Users & Billing',
    telemetry: 'Telemetry',
    systemSpace: 'System & Space',
    workspace: 'Workspace',
    services: 'Services',
    systemCore: 'System Core',
    nodesUnit: 'nodes'
  },
  cmd: {
    title: 'Spatial Command Palette',
    openHint: 'Open command palette (⌘K)',
    quickJump: 'Quick Jump',
    placeholder: 'Search routes, glass modes, palettes, or controls...',
    empty: 'No matching routes or commands',
    groupRoutes: 'Navigation',
    groupActions: 'Liquid Glass & Spatial Controls',
    navigate: 'Navigate',
    select: 'Open'
  },
  cockpit: {
    telemetryStream: 'GATEWAY TELEMETRY // LIVE STREAM'
  },
  themes: {
    astral: 'Astral Iris · Plasma',
    glacier: 'Alpine Glacier · Tahoe',
    magma: 'Solar Magma · Thermal',
    prism: 'Liquid Emerald · Aurora'
  },
  glass: {
    studioTitle: 'Liquid Glass Optics',
    studioHint: 'Live material, refraction & spatial stage controls',
    openStudio: 'Open Liquid Glass Control Center',
    materialLabel: 'Glass Material',
    paletteLabel: 'Optical Atmosphere',
    appearanceLabel: 'Appearance',
    workspaceLabel: 'Workspace Layout',
    lidarLabel: '3D LiDAR Backdrop',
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
    liteDesc: 'Disable Liquid Glass, blur & 3D effects for max FPS',
    liteEnableHint: 'Enable Lite Mode (turn off glass & motion effects)',
    liteDisableHint: 'Disable Lite Mode (restore Liquid Glass & LiDAR)',
    liteActiveStatus: 'Lite Mode Active · Zero Blur / Zero Motion',
    liteStandbyTitle: '3D LiDAR Paused (Lite Mode)',
    liteStandbyDesc: 'Real-time point cloud & glass blur paused to save GPU',
    liteResumeBtn: 'Restore Effects',
    modes: {
      clear: 'Clear',
      clearDesc: 'Crystal refraction',
      regular: 'Regular',
      regularDesc: 'Adaptive frost',
      prism: 'Prism',
      prismDesc: 'RGB dispersion'
    }
  },
  toggleAmbientOn: 'Disable point cloud backdrop',
  toggleAmbientOff: 'Enable point cloud backdrop',
  classes: {
    all: 'All Classes',
    ground: 'Ground',
    road: 'Road',
    building: 'Building',
    vegetation: 'Vegetation',
    vehicle: 'Vehicle'
  },
  modes: {
    semantic: 'Semantic',
    elevation: 'Elevation',
    intensity: 'Intensity'
  }
} as const

export default en
