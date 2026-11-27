<template>
  <!-- Custom Home Content: Full Page Mode -->
  <div v-if="hasHomeContent" class="min-h-screen">
    <!-- iframe mode -->
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <!-- HTML mode - SECURITY: homeContent is admin-only setting, XSS risk is acceptable -->
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- Compact Home Page -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-dark-950 dark:text-white"
  >
    <header class="border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-dark-800">
      <nav class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <img
            :src="siteLogo || '/logo.svg'"
            alt="Logo"
            class="h-9 w-9 shrink-0 rounded-lg object-contain"
          />
          <span class="min-w-0 truncate text-base font-semibold">{{ siteName }}</span>
        </div>
        <div class="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
          <LocaleSwitcher />
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="t('home.viewDocs')"
          >
            <Icon name="book" size="md" />
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white"
            :title="t('nav.modelPlaza')"
          >
            <Icon name="grid" size="md" />
            <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
          </router-link>
          <button
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            @click="toggleTheme"
          >
            <Icon v-if="isDark" name="sun" size="md" />
            <Icon v-else name="moon" size="md" />
          </button>
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
          </router-link>
        </div>
      </nav>
    </header>

    <main class="flex min-w-0 flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div class="min-w-0 max-w-2xl text-center">
        <img
          :src="siteLogo || '/logo.svg'"
          alt="Logo"
          class="mx-auto mb-6 h-20 w-20 rounded-2xl object-contain"
        />
        <h1 class="[overflow-wrap:anywhere] text-3xl font-bold md:text-4xl">{{ siteName }}</h1>
        <p class="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere] text-base text-gray-600 dark:text-dark-300">{{ siteSubtitle }}</p>
        <router-link
          :to="isAuthenticated ? dashboardPath : '/login'"
          class="mt-8 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
        >
          {{ isAuthenticated ? t('home.goToDashboard') : t('home.login') }}
        </router-link>
      </div>
    </main>

    <footer class="min-w-0 border-t border-gray-200 px-4 py-5 text-center text-sm text-gray-500 [overflow-wrap:anywhere] sm:px-6 dark:border-dark-800 dark:text-dark-400">
      &copy; {{ currentYear }} {{ siteName }}
    </footer>
  </div>

  <!-- Default Home Page: Spatial 12-Col Asymmetric Bento × Apple Liquid Glass × 3D LiDAR -->
  <div
    v-else
    class="lg-canvas-backdrop relative flex min-h-screen flex-col overflow-x-hidden text-slate-900 transition-colors duration-300 dark:text-white"
  >
    <!-- Full-Bleed Theme-Driven Optical Aurora + 3D LiDAR Point Cloud Stage -->
    <div v-if="!liteMode" class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div class="spatial-topo-grid absolute inset-0"></div>
      <div
        class="lg-aurora-orb lg-orb-1 absolute -left-24 -top-28 h-[38rem] w-[38rem] rounded-full blur-[120px] transition-colors duration-500"
      ></div>
      <div
        class="lg-aurora-orb lg-orb-2 absolute -right-24 top-1/4 h-[40rem] w-[40rem] rounded-full blur-[130px] transition-colors duration-500"
        style="animation-delay: -5s"
      ></div>
      <div
        class="lg-aurora-orb lg-orb-3 absolute -bottom-32 left-1/3 h-[34rem] w-[34rem] rounded-full blur-[120px] transition-colors duration-500"
        style="animation-delay: -10s"
      ></div>

      <LidarPointCloudCanvas
        v-if="lidarBgEnabled"
        variant="hero"
        :active-class="activeClass"
        :color-mode="colorMode"
        :show-boxes="showBoxes"
        @stats="handleLidarStats"
        @probe="handleLidarProbe"
      />

      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_28%,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.05)_56%,rgba(15,23,42,0.06)_100%)] dark:bg-[radial-gradient(ellipse_at_24%_28%,rgba(0,0,0,0.42)_0%,rgba(0,0,0,0.08)_56%,rgba(0,0,0,0.56)_100%)]"
      ></div>
    </div>

    <!-- Floating Apple Liquid Glass Dynamic Island Navbar -->
    <header class="sticky top-4 z-30 px-4 sm:px-6">
      <div class="mx-auto max-w-6xl">
        <LiquidGlassSurface variant="pill" tone="elevated" :interactive="true" class="overflow-visible px-2.5 py-2 sm:px-4">
          <nav class="flex items-center justify-between gap-2 sm:gap-3">
            <!-- Brand Jewel -->
            <div class="flex min-w-0 items-center gap-2 pl-0.5 sm:gap-3 sm:pl-1">
              <div
                class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20 sm:h-9 sm:w-9"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                <LidarBrandMark v-else />
              </div>
              <div class="flex min-w-0 items-center gap-2">
                <span class="max-w-[104px] truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white sm:max-w-none sm:text-base">
                  {{ siteName }}
                </span>
                <span
                  class="hidden shrink-0 rounded-full bg-primary-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary-700 ring-1 ring-primary-500/25 dark:bg-primary-400/15 dark:text-primary-300 dark:ring-primary-400/30 sm:inline-block"
                >
                  Spatial LiDAR
                </span>
              </div>
            </div>

            <!-- Nav Actions -->
            <div class="flex shrink-0 items-center gap-1 sm:gap-2">
              <LiquidGlassControlCenter :show-workspace-controls="false" />
              <LocaleSwitcher />

              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="hidden rounded-full p-2 text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white md:inline-flex"
                :title="t('home.viewDocs')"
              >
                <Icon name="book" size="md" />
              </a>

              <router-link
                v-if="showModelPlazaEntry"
                to="/model-plaza"
                class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-100 dark:hover:bg-white/10 dark:hover:text-white sm:px-3"
                :title="t('nav.modelPlaza')"
              >
                <Icon name="grid" size="sm" />
                <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
              </router-link>

              <button
                type="button"
                @click="toggleTheme"
                class="hidden rounded-full p-2 text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white sm:inline-flex"
                :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
              >
                <Icon v-if="isDark" name="sun" size="md" />
                <Icon v-else name="moon" size="md" />
              </button>

              <router-link
                v-if="isAuthenticated"
                :to="dashboardPath"
                class="lg-pill-btn lg-pill-btn-primary shrink-0 whitespace-nowrap py-1.5 pl-1.5 pr-3 text-xs sm:pr-3.5"
              >
                <span
                  class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/25 text-[10px] font-bold text-white"
                >
                  {{ userInitial }}
                </span>
                <span>{{ t('home.dashboard') }}</span>
              </router-link>
              <router-link
                v-else
                to="/login"
                class="lg-pill-btn lg-pill-btn-primary shrink-0 whitespace-nowrap px-3.5 py-1.5 text-xs sm:px-4"
              >
                {{ t('home.login') }}
              </router-link>
            </div>
          </nav>
        </LiquidGlassSurface>
      </div>
    </header>

    <!-- Main 12-Column Asymmetric Spatial Bento Showcase -->
    <main class="relative z-10 flex-1 px-4 pb-16 pt-10 sm:px-6 md:pt-14">
      <div class="mx-auto max-w-6xl space-y-8">
        <!-- SECTION 1: 12-Col Asymmetric Spatial Hero + Stacked Dual LiDAR Inspector Deck -->
        <section class="grid items-stretch gap-6 lg:grid-cols-12">
          <!-- Left 7 Cols: Monumental Editorial Command Stage + Live Telemetry Micro-Bento -->
          <div class="flex flex-col justify-between gap-8 py-2 lg:col-span-7 lg:pr-4">
            <div class="text-center lg:text-left">
              <div class="mb-5 inline-block">
                <LiquidGlassSurface variant="chip" :interactive="false" class="px-4 py-1.5">
                  <div class="flex items-center gap-2.5 text-[11px] font-semibold tracking-wider text-primary-700 dark:text-primary-200">
                    <span class="relative flex h-2 w-2">
                      <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-75"></span>
                      <span class="relative inline-flex h-2 w-2 rounded-full bg-primary-500"></span>
                    </span>
                    <span class="font-mono uppercase">{{ st('badge') }}</span>
                  </div>
                </LiquidGlassSurface>
              </div>

              <h1
                class="lg-hero-title mb-5 text-5xl font-bold tracking-[-0.04em] md:text-6xl lg:text-[4.5rem] lg:leading-[1.03]"
              >
                {{ siteName }}
              </h1>

              <p class="mx-auto mb-8 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-dark-200/90 md:text-xl lg:mx-0">
                {{ siteSubtitle }}
              </p>

              <!-- Tactile Liquid Glass Capsule Actions -->
              <div class="flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <router-link
                  :to="isAuthenticated ? dashboardPath : '/login'"
                  class="lg-pill-btn lg-pill-btn-primary px-8 py-3.5 text-sm sm:text-base"
                >
                  <span>{{ isAuthenticated ? t('home.goToDashboard') : t('home.getStarted') }}</span>
                  <Icon name="arrowRight" size="md" :stroke-width="2" />
                </router-link>

                <button
                  type="button"
                  @click="showBoxes = !showBoxes"
                  class="lg-pill-btn lg-pill-btn-glass px-5 py-3.5 text-sm text-slate-800 dark:text-white"
                >
                  <span
                    class="h-2 w-2 rounded-full transition-colors"
                    :class="showBoxes ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]' : 'bg-slate-400'"
                  ></span>
                  <span>{{ showBoxes ? st('boxesOn') : st('boxesOff') }}</span>
                </button>
              </div>
            </div>

            <!-- Inline 3-Tile Spatial Telemetry Micro-Bento -->
            <div class="grid grid-cols-3 gap-3.5">
              <LiquidGlassSurface variant="card" :interactive="true" class="p-4">
                <p class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ st('metricReturns') }}
                </p>
                <p class="mt-1 font-mono text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  {{ lidarCounts.total.toLocaleString() }}
                </p>
                <p class="mt-0.5 text-[11px] text-primary-600 dark:text-primary-300">
                  {{ st('scanLive') }}
                </p>
              </LiquidGlassSurface>

              <LiquidGlassSurface variant="card" :interactive="true" class="p-4">
                <p class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ st('metricSemantics') }}
                </p>
                <p class="mt-1 font-mono text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  5 <span class="text-xs font-medium opacity-70">ASPRS</span>
                </p>
                <p class="mt-0.5 truncate text-[11px] text-slate-600 dark:text-dark-200">
                  {{ activeClass === 'all' ? st('classes.all') : st(`classes.${activeClass}`) }}
                </p>
              </LiquidGlassSurface>

              <LiquidGlassSurface variant="card" :interactive="true" class="p-4">
                <p class="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-dark-300">
                  {{ st('metricProbe') }}
                </p>
                <p class="mt-1 font-mono text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  {{ hoverProbe ? `${hoverProbe.z.toFixed(1)}m` : '200 OK' }}
                </p>
                <p class="mt-0.5 truncate text-[11px] text-emerald-600 dark:text-emerald-400">
                  {{ hoverProbe ? `${st(`classes.${hoverProbe.cls}`)} · I ${Math.round(hoverProbe.intensity * 100)}%` : st('probeHint') }}
                </p>
              </LiquidGlassSurface>
            </div>
          </div>

          <!-- Right 5 Cols: Stacked Dual Optical Inspector Deck (Terminal + Vertical LiDAR Class Inspector) -->
          <div class="flex flex-col gap-5 lg:col-span-5">
            <!-- Top Module: Optical Glass Gateway Stream Terminal (preserves .terminal-container) -->
            <div class="terminal-container w-full">
              <LiquidGlassSurface variant="card" :interactive="true" class="p-1.5">
                <div class="terminal-window">
                  <div class="terminal-header">
                    <div class="terminal-buttons">
                      <span class="btn-close"></span>
                      <span class="btn-minimize"></span>
                      <span class="btn-maximize"></span>
                    </div>
                    <span class="terminal-title">{{ siteName.toLowerCase() }} · spatial stream</span>
                    <span class="terminal-live">LIVE</span>
                  </div>
                  <div class="terminal-body">
                    <div class="code-line line-1">
                      <span class="code-prompt">$</span>
                      <span class="code-cmd">curl</span>
                      <span class="code-flag">-X POST</span>
                      <span class="code-url">/v1/messages</span>
                    </div>
                    <div class="code-line line-2">
                      <span class="code-comment"># Routing to upstream...</span>
                    </div>
                    <div class="code-line line-3">
                      <span class="code-success">200 OK</span>
                      <span class="code-response">{ "content": "Hello!" }</span>
                    </div>
                    <div class="code-line line-4">
                      <span class="code-prompt">$</span>
                      <span class="cursor"></span>
                    </div>
                  </div>
                </div>
              </LiquidGlassSurface>
            </div>

            <!-- Bottom Module: Vertical Interactive LiDAR Point Cloud Classification Inspector -->
            <LiquidGlassSurface variant="card" :interactive="true" class="flex-1 p-5">
              <div class="mb-3.5 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="h-2 w-2 rounded-full bg-primary-400 shadow-[0_0_8px_rgb(var(--color-primary-400))]"></span>
                  <span class="font-mono text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-white">
                    {{ st('inspectorTitle') }}
                  </span>
                </div>
                <!-- Compact Color Mode Switcher -->
                <div class="inline-flex items-center rounded-full bg-black/5 p-0.5 ring-1 ring-black/5 dark:bg-black/35 dark:ring-white/10">
                  <button
                    v-for="modeItem in colorModeOptions"
                    :key="modeItem.key"
                    type="button"
                    @click="colorMode = modeItem.key"
                    class="rounded-full px-2.5 py-1 text-[11px] font-medium transition-all"
                    :class="
                      colorMode === modeItem.key
                        ? 'bg-white/95 text-slate-900 shadow-sm dark:bg-primary-400/30 dark:text-primary-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-dark-300 dark:hover:text-white'
                    "
                  >
                    {{ st(modeItem.labelKey) }}
                  </button>
                </div>
              </div>

              <!-- Interactive ASPRS Class Layer Rows with Live Distribution Bars -->
              <div class="space-y-1.5">
                <button
                  v-for="item in semanticClassOptions"
                  :key="item.key"
                  type="button"
                  @click="activeClass = item.key"
                  class="flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-xs transition-all duration-150"
                  :class="
                    activeClass === item.key
                      ? 'bg-primary-600/90 text-white shadow-sm dark:bg-primary-400/25 dark:text-white dark:ring-1 dark:ring-primary-300/35'
                      : 'text-slate-700 hover:bg-white/55 dark:text-dark-200 dark:hover:bg-white/[0.07]'
                  "
                >
                  <span
                    class="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm"
                    :style="item.key !== 'all' ? { backgroundColor: semanticDotColor(item.key) } : undefined"
                    :class="item.key === 'all' && 'bg-gradient-to-br from-primary-400 via-fuchsia-400 to-amber-400'"
                  ></span>
                  <span v-if="item.code" class="w-7 shrink-0 font-mono text-[10px] opacity-70">{{ item.code }}</span>
                  <span v-else class="w-7 shrink-0 font-mono text-[10px] opacity-70">ALL</span>
                  <span class="min-w-0 flex-1 truncate font-medium">{{ st(item.labelKey) }}</span>
                  <!-- Live Point Density Bar -->
                  <div class="hidden h-1.5 w-20 overflow-hidden rounded-full bg-black/10 dark:bg-white/10 sm:block">
                    <div
                      class="h-full rounded-full transition-all duration-300"
                      :style="{
                        width: `${classPercentage(item.key)}%`,
                        backgroundColor: item.key === 'all' ? 'rgb(var(--color-primary-400))' : semanticDotColor(item.key)
                      }"
                    ></div>
                  </div>
                  <span class="w-11 shrink-0 text-right font-mono text-[11px] opacity-80">
                    {{ classCount(item.key).toLocaleString() }}
                  </span>
                </button>
              </div>
            </LiquidGlassSurface>
          </div>
        </section>

        <!-- SECTION 2: 12-Col Asymmetric Apple Product Bento Grid -->
        <section class="grid gap-6 lg:grid-cols-12">
          <!-- Wide Featured Bento Card (7 cols): Unified Gateway + Integrated Capability Capsules -->
          <LiquidGlassSurface variant="card" :interactive="true" class="group flex flex-col justify-between p-8 lg:col-span-7">
            <div>
              <div class="mb-6 flex items-center justify-between gap-4">
                <div
                  class="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-600 ring-1 ring-primary-400/30 transition-transform duration-300 group-hover:scale-105 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-300/30"
                >
                  <Icon name="server" size="md" />
                </div>
                <span class="rounded-full bg-primary-500/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-200">
                  01 · GATEWAY CORE
                </span>
              </div>
              <h2 class="mb-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
                {{ t('home.features.unifiedGateway') }}
              </h2>
              <p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-dark-200 md:text-base">
                {{ t('home.features.unifiedGatewayDesc') }}
              </p>
            </div>

            <!-- Integrated Capability Pills inside the Featured Bento Card -->
            <div class="mt-8 flex flex-wrap items-center gap-2.5 border-t border-black/5 pt-6 dark:border-white/10">
              <div class="inline-flex items-center gap-2 rounded-full bg-white/65 px-3.5 py-1.5 text-xs font-medium text-slate-800 ring-1 ring-black/5 dark:bg-white/10 dark:text-dark-100 dark:ring-white/15">
                <Icon name="swap" size="sm" class="text-primary-600 dark:text-primary-300" />
                <span>{{ t('home.tags.subscriptionToApi') }}</span>
              </div>
              <div class="inline-flex items-center gap-2 rounded-full bg-white/65 px-3.5 py-1.5 text-xs font-medium text-slate-800 ring-1 ring-black/5 dark:bg-white/10 dark:text-dark-100 dark:ring-white/15">
                <Icon name="shield" size="sm" class="text-fuchsia-600 dark:text-fuchsia-300" />
                <span>{{ t('home.tags.stickySession') }}</span>
              </div>
              <div class="inline-flex items-center gap-2 rounded-full bg-white/65 px-3.5 py-1.5 text-xs font-medium text-slate-800 ring-1 ring-black/5 dark:bg-white/10 dark:text-dark-100 dark:ring-white/15">
                <Icon name="chart" size="sm" class="text-amber-600 dark:text-amber-300" />
                <span>{{ t('home.tags.realtimeBilling') }}</span>
              </div>
            </div>
          </LiquidGlassSurface>

          <!-- Stacked Right Bento Column (5 cols): 2 Sleek Horizontal Feature Cards -->
          <div class="flex flex-col gap-6 lg:col-span-5">
            <LiquidGlassSurface variant="card" :interactive="true" class="group flex-1 p-6">
              <div class="flex items-start gap-4">
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-500/12 text-primary-600 ring-1 ring-primary-400/25 transition-transform duration-300 group-hover:scale-105 dark:bg-white/[0.07] dark:text-primary-200 dark:ring-white/15"
                >
                  <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
                    />
                  </svg>
                </div>
                <div class="min-w-0 flex-1">
                  <div class="mb-1 flex items-center justify-between gap-2">
                    <h3 class="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      {{ t('home.features.multiAccount') }}
                    </h3>
                    <span class="font-mono text-[10px] text-slate-400 dark:text-dark-400">02</span>
                  </div>
                  <p class="text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                    {{ t('home.features.multiAccountDesc') }}
                  </p>
                </div>
              </div>
            </LiquidGlassSurface>

            <LiquidGlassSurface variant="card" :interactive="true" class="group flex-1 p-6">
              <div class="flex items-start gap-4">
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-500/12 text-primary-600 ring-1 ring-primary-400/25 transition-transform duration-300 group-hover:scale-105 dark:bg-white/[0.07] dark:text-primary-200 dark:ring-white/15"
                >
                  <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z"
                    />
                  </svg>
                </div>
                <div class="min-w-0 flex-1">
                  <div class="mb-1 flex items-center justify-between gap-2">
                    <h3 class="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      {{ t('home.features.balanceQuota') }}
                    </h3>
                    <span class="font-mono text-[10px] text-slate-400 dark:text-dark-400">03</span>
                  </div>
                  <p class="text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                    {{ t('home.features.balanceQuotaDesc') }}
                  </p>
                </div>
              </div>
            </LiquidGlassSurface>
          </div>

          <!-- Full-Width 12-Col Horizontal Split Provider Matrix Panel -->
          <LiquidGlassSurface variant="card" :interactive="true" class="p-7 lg:col-span-12">
            <div class="grid items-center gap-6 lg:grid-cols-12">
              <div class="text-center lg:col-span-4 lg:text-left">
                <p class="mb-1 font-mono text-[10px] uppercase tracking-widest text-primary-600 dark:text-primary-300">
                  UPSTREAM MATRIX
                </p>
                <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {{ t('home.providers.title') }}
                </h2>
                <p class="mt-1 text-sm text-slate-600 dark:text-dark-300">
                  {{ t('home.providers.description') }}
                </p>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-3 lg:col-span-8 lg:justify-end">
                <div class="flex items-center gap-2.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-black/5 dark:bg-white/[0.08] dark:ring-white/15">
                  <div class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-500 shadow-sm">
                    <span class="text-xs font-bold text-white">C</span>
                  </div>
                  <span class="text-sm font-medium text-slate-800 dark:text-dark-100">{{ t('home.providers.claude') }}</span>
                  <span class="rounded-full bg-primary-500/15 px-2 py-0.5 text-[10px] font-semibold text-primary-700 dark:text-primary-300">{{ t('home.providers.supported') }}</span>
                </div>

                <div class="flex items-center gap-2.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-black/5 dark:bg-white/[0.08] dark:ring-white/15">
                  <div class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-600 shadow-sm">
                    <span class="text-xs font-bold text-white">G</span>
                  </div>
                  <span class="text-sm font-medium text-slate-800 dark:text-dark-100">GPT</span>
                  <span class="rounded-full bg-primary-500/15 px-2 py-0.5 text-[10px] font-semibold text-primary-700 dark:text-primary-300">{{ t('home.providers.supported') }}</span>
                </div>

                <div class="flex items-center gap-2.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-black/5 dark:bg-white/[0.08] dark:ring-white/15">
                  <div class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm">
                    <span class="text-xs font-bold text-white">G</span>
                  </div>
                  <span class="text-sm font-medium text-slate-800 dark:text-dark-100">{{ t('home.providers.gemini') }}</span>
                  <span class="rounded-full bg-primary-500/15 px-2 py-0.5 text-[10px] font-semibold text-primary-700 dark:text-primary-300">{{ t('home.providers.supported') }}</span>
                </div>

                <div class="flex items-center gap-2.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-black/5 dark:bg-white/[0.08] dark:ring-white/15">
                  <div class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 shadow-sm">
                    <span class="text-xs font-bold text-white">A</span>
                  </div>
                  <span class="text-sm font-medium text-slate-800 dark:text-dark-100">{{ t('home.providers.antigravity') }}</span>
                  <span class="rounded-full bg-primary-500/15 px-2 py-0.5 text-[10px] font-semibold text-primary-700 dark:text-primary-300">{{ t('home.providers.supported') }}</span>
                </div>

                <div class="flex items-center gap-2.5 rounded-full bg-white/45 px-4 py-2 opacity-75 ring-1 ring-black/5 dark:bg-white/[0.05] dark:ring-white/10">
                  <div class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-slate-500 to-slate-600">
                    <span class="text-xs font-bold text-white">+</span>
                  </div>
                  <span class="text-sm font-medium text-slate-700 dark:text-dark-200">{{ t('home.providers.more') }}</span>
                  <span class="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-dark-300">{{ t('home.providers.soon') }}</span>
                </div>
              </div>
            </div>
          </LiquidGlassSurface>
        </section>
      </div>
    </main>

    <!-- Floating Liquid Glass Footer -->
    <footer class="relative z-10 px-4 pb-8 sm:px-6">
      <div class="mx-auto max-w-6xl">
        <LiquidGlassSurface variant="pill" :interactive="false" class="!rounded-3xl px-6 py-3.5 sm:!rounded-full">
          <div class="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p class="text-xs text-slate-600 dark:text-dark-200 sm:text-sm">
              &copy; {{ currentYear }} {{ siteName }}. {{ t('home.footer.allRightsReserved') }}
            </p>
            <div class="flex items-center gap-5">
              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-dark-200 dark:hover:text-white sm:text-sm"
              >
                {{ t('home.docs') }}
              </a>
              <a
                :href="githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-dark-200 dark:hover:text-white sm:text-sm"
              >
                GitHub
              </a>
            </div>
          </div>
        </LiquidGlassSurface>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import LiquidGlassControlCenter from '../../components/LiquidGlassControlCenter.vue'
import { useLidarBackground } from '../../composables/useLidarBackground'
import { usePerformanceMode } from '../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../locales'
import { useColorTheme, type ColorThemeId } from '../../composables/useColorTheme'
import LiquidGlassSurface from '../../components/LiquidGlassSurface.vue'
import LidarBrandMark from '../../components/LidarBrandMark.vue'
import LidarPointCloudCanvas, {
  type LidarClassCounts,
  type LidarColorMode,
  type LidarHoverProbe,
  type LidarSemanticClass
} from '../../components/LidarPointCloudCanvas.vue'
import Icon from '@/components/icons/Icon.vue'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'

const { t } = useI18n()

const authStore = useAuthStore()
const appStore = useAppStore()
const { colorTheme } = useColorTheme()
const { lidarBgEnabled } = useLidarBackground()
const { liteMode } = usePerformanceMode()
const { st } = useSpatialI18n()

// Site settings - directly from appStore (already initialized from injected config)
const siteName = computed(() => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'Sub2API')
const siteLogo = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true }))
const siteSubtitle = computed(() => appStore.cachedPublicSettings?.site_subtitle || 'AI API Gateway Platform')
const docUrl = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || ''))
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(() => appStore.cachedPublicSettings?.compact_home_enabled === true)
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))

const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

// LiDAR Point Cloud Interactive State
const activeClass = ref<LidarSemanticClass | 'all'>('all')
const colorMode = ref<LidarColorMode>('semantic')
const showBoxes = ref(true)
const hoverProbe = ref<LidarHoverProbe | null>(null)
const lidarCounts = ref<LidarClassCounts>({
  total: 0,
  ground: 0,
  road: 0,
  building: 0,
  vegetation: 0,
  vehicle: 0
})

const DOT_PALETTES: Record<ColorThemeId, Record<LidarSemanticClass, string>> = {
  astral: {
    ground: '#818cf8',
    road: '#b08aff',
    building: '#60b9ff',
    vegetation: '#c076f8',
    vehicle: '#ffa24a'
  },
  magma: {
    ground: '#a4847c',
    road: '#f4728c',
    building: '#fb9e4a',
    vegetation: '#e879a5',
    vehicle: '#fee066'
  },
  glacier: {
    ground: '#749ecc',
    road: '#60a5fa',
    building: '#38cefc',
    vegetation: '#34dab0',
    vehicle: '#fbbf24'
  },
  prism: {
    ground: '#5eead4',
    road: '#38bdf8',
    building: '#34d399',
    vegetation: '#a78bfa',
    vehicle: '#fbbf24'
  }
}

const semanticClassOptions: Array<{
  key: LidarSemanticClass | 'all'
  code?: string
  labelKey: string
}> = [
  { key: 'all', labelKey: 'classes.all' },
  { key: 'ground', code: 'C2', labelKey: 'classes.ground' },
  { key: 'road', code: 'C11', labelKey: 'classes.road' },
  { key: 'building', code: 'C6', labelKey: 'classes.building' },
  { key: 'vegetation', code: 'C5', labelKey: 'classes.vegetation' },
  { key: 'vehicle', code: 'C7', labelKey: 'classes.vehicle' }
]

const colorModeOptions: Array<{ key: LidarColorMode; labelKey: string }> = [
  { key: 'semantic', labelKey: 'modes.semantic' },
  { key: 'elevation', labelKey: 'modes.elevation' },
  { key: 'intensity', labelKey: 'modes.intensity' }
]

function handleLidarStats(counts: LidarClassCounts) {
  lidarCounts.value = counts
}

function handleLidarProbe(info: LidarHoverProbe | null) {
  hoverProbe.value = info
}

function semanticDotColor(cls: LidarSemanticClass): string {
  return (DOT_PALETTES[colorTheme.value] ?? DOT_PALETTES.astral)[cls]
}

function classCount(key: LidarSemanticClass | 'all'): number {
  return key === 'all' ? lidarCounts.value.total : lidarCounts.value[key]
}

function classPercentage(key: LidarSemanticClass | 'all'): number {
  if (key === 'all') return 100
  const total = Math.max(1, lidarCounts.value.total)
  return Math.max(6, Math.round((lidarCounts.value[key] / total) * 100))
}

// Theme
const isDark = ref(document.documentElement.classList.contains('dark'))
const githubUrl = 'https://github.com/Wei-Shaw/sub2api'

// Auth state
const isAuthenticated = computed(() => authStore.isAuthenticated)
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value)
)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => (isAdmin.value ? '/admin/dashboard' : '/dashboard'))
const userInitial = computed(() => {
  const user = authStore.user
  if (!user || !user.email) return ''
  return user.email.charAt(0).toUpperCase()
})

const currentYear = computed(() => new Date().getFullYear())

let themeObserver: MutationObserver | null = null

function toggleTheme() {
  isDark.value = !isDark.value
  const html = document.documentElement
  html.classList.add('theme-switching')
  html.classList.toggle('dark', isDark.value)
  void html.offsetWidth
  window.requestAnimationFrame(() => {
    html.classList.remove('theme-switching')
  })
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  if (
    savedTheme === 'dark' ||
    (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
  ) {
    isDark.value = true
    document.documentElement.classList.add('dark')
  } else {
    isDark.value = document.documentElement.classList.contains('dark')
  }
}

onMounted(() => {
  initTheme()
  if (typeof MutationObserver !== 'undefined') {
    themeObserver = new MutationObserver(() => {
      isDark.value = document.documentElement.classList.contains('dark')
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
  }
  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
})
</script>

<style scoped>
.terminal-container {
  position: relative;
  display: block;
}

.terminal-window {
  background: linear-gradient(
    155deg,
    rgb(var(--color-dark-900) / 0.8) 0%,
    rgb(var(--color-dark-950) / 0.86) 100%
  );
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.terminal-header {
  display: flex;
  align-items: center;
  padding: 11px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.terminal-buttons {
  display: flex;
  gap: 7px;
}

.terminal-buttons span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.btn-close {
  background: #ff5f57;
}
.btn-minimize {
  background: #febc2e;
}
.btn-maximize {
  background: #28c840;
}

.terminal-title {
  flex: 1;
  text-align: center;
  font-size: 11.5px;
  font-family: ui-monospace, monospace;
  color: rgb(var(--color-dark-200));
}

.terminal-live {
  font-size: 10px;
  font-family: ui-monospace, monospace;
  letter-spacing: 0.08em;
  color: rgb(var(--color-primary-300));
  background: rgb(var(--color-primary-500) / 0.18);
  border: 1px solid rgb(var(--color-primary-300) / 0.35);
  border-radius: 9999px;
  padding: 1px 8px;
}

.terminal-body {
  padding: 16px 20px;
  font-family: ui-monospace, 'Fira Code', monospace;
  font-size: 13px;
  line-height: 1.9;
}

.code-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  opacity: 0;
  animation: line-appear 0.5s ease forwards;
}

.line-1 {
  animation-delay: 0.25s;
}
.line-2 {
  animation-delay: 0.9s;
}
.line-3 {
  animation-delay: 1.6s;
}
.line-4 {
  animation-delay: 2.2s;
}

@keyframes line-appear {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.code-prompt {
  color: rgb(var(--color-primary-300));
  font-weight: bold;
}
.code-cmd {
  color: #7dd3fc;
}
.code-flag {
  color: #e879f9;
}
.code-url {
  color: rgb(var(--color-primary-400));
}
.code-comment {
  color: rgb(var(--color-dark-400));
  font-style: italic;
}
.code-success {
  color: #6ee7b7;
  background: rgba(16, 185, 129, 0.18);
  padding: 2px 8px;
  border-radius: 6px;
  font-weight: 600;
}
.code-response {
  color: #fdba74;
}

.cursor {
  display: inline-block;
  width: 7px;
  height: 15px;
  background: rgb(var(--color-primary-400));
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}
</style>
