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

  <!-- Compact Home Page: HUBU304Lidar Liquid Glass Edition -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="lg-canvas-backdrop relative flex min-h-screen flex-col overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-white"
  >
    <SpatialStageBackdrop variant="compact" />

    <header class="sticky top-4 z-30 px-4 sm:px-6">
      <div class="mx-auto max-w-5xl">
        <LiquidGlassSurface variant="pill" tone="elevated" :interactive="true" class="overflow-visible px-3 py-2 sm:px-4">
          <nav class="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div class="flex min-w-0 flex-1 items-center gap-2.5">
              <div
                class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                <PrismBrandMark v-else />
              </div>
              <span class="min-w-0 truncate text-sm font-semibold tracking-tight sm:text-base">{{ siteName }}</span>
            </div>

            <div class="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-1.5 sm:gap-2">
              <LiquidGlassControlCenter :show-workspace-controls="false" />
              <LocaleSwitcher />
              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="sp-focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
                :title="t('home.viewDocs')"
              >
                <Icon name="book" size="md" />
              </a>
              <router-link
                v-if="showModelPlazaEntry"
                to="/model-plaza"
                class="sp-focus-ring flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white"
                :title="t('nav.modelPlaza')"
              >
                <Icon name="grid" size="sm" />
                <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
              </router-link>
              <button
                type="button"
                class="sp-focus-ring hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white sm:flex"
                :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
                @click="toggleColorMode"
              >
                <Icon v-if="isDark" name="sun" size="md" />
                <Icon v-else name="moon" size="md" />
              </button>
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                data-testid="compact-nav-auth-link"
                class="lg-pill-btn lg-pill-btn-primary shrink-0 whitespace-nowrap px-3.5 py-1.5 text-xs sm:px-4"
              >
                {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
              </router-link>
            </div>
          </nav>
        </LiquidGlassSurface>
      </div>
    </header>

    <main class="relative z-10 flex min-w-0 flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <LiquidGlassSurface variant="sheet" tone="elevated" :interactive="true" class="w-full max-w-xl p-8 text-center sm:p-10">
        <div
          class="mx-auto mb-6 flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl bg-white/85 p-2.5 shadow-sm ring-1 ring-white/85 dark:bg-white/10 dark:ring-white/20"
        >
          <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
          <PrismBrandMark v-else />
        </div>
        <div class="mb-3 flex justify-center">
          <SpatialStatusPill
            tone="ok"
            size="xs"
            :pulse="true"
            :label="st('home.internalBadge')"
          />
        </div>
        <h1 class="[overflow-wrap:anywhere] text-3xl font-bold leading-[1.2] tracking-[-0.03em] md:text-4xl">
          {{ siteName }}
        </h1>
        <p class="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-slate-600 dark:text-dark-200 sm:text-base">
          {{ siteSubtitle }}
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="lg-pill-btn lg-pill-btn-primary inline-flex px-6 py-2.5 text-sm"
          >
            <span>{{ isAuthenticated ? t('home.goToDashboard') : st('home.memberLogin') }}</span>
            <Icon name="arrowRight" size="sm" />
          </router-link>
        </div>
      </LiquidGlassSurface>
    </main>

    <footer class="relative z-10 px-4 py-6 text-center font-mono text-xs text-slate-500 dark:text-dark-400">
      {{ siteName }} · {{ st('home.footer.internalNotice') }}
    </footer>
  </div>

  <!-- Default Home Page: HUBU304Lidar Internal AI Gateway -->
  <div
    v-else
    class="lg-canvas-backdrop relative flex min-h-screen flex-col overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-white"
  >
    <!-- L0 Architectural Canvas -->
    <SpatialStageBackdrop variant="home" />

    <!-- Floating Apple Liquid Glass Dynamic Island Header -->
    <header class="sticky top-4 z-30 px-4 sm:px-6">
      <div class="mx-auto max-w-6xl">
        <LiquidGlassSurface variant="pill" tone="elevated" :interactive="true" class="overflow-visible px-2.5 py-2 sm:px-4">
          <nav class="flex items-center justify-between gap-2 sm:gap-3">
            <!-- Brand Prism Jewel -->
            <div class="flex min-w-0 items-center gap-2 pl-0.5 sm:gap-3 sm:pl-1">
              <div
                class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20 sm:h-9 sm:w-9"
              >
                <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
                <PrismBrandMark v-else />
              </div>
              <div class="flex min-w-0 items-center gap-2">
                <span class="max-w-[92px] truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:max-w-none sm:text-base">
                  {{ siteName }}
                </span>
                <SpatialStatusPill
                  data-testid="home-brand-mode-badge"
                  :tone="liteMode ? 'ok' : 'info'"
                  size="xs"
                  :dot="false"
                  mono
                  class="hidden shrink-0 uppercase tracking-wider sm:inline-flex"
                >
                  {{ liteMode ? st('glass.liteShort') : st('prism.studioTag') }}
                </SpatialStatusPill>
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
                class="sp-focus-ring hidden rounded-full p-2 text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white md:inline-flex"
                :title="t('home.viewDocs')"
              >
                <Icon name="book" size="md" />
              </a>

              <router-link
                v-if="showModelPlazaEntry"
                to="/model-plaza"
                class="sp-focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-100 dark:hover:bg-white/10 dark:hover:text-white sm:px-3"
                :title="t('nav.modelPlaza')"
              >
                <Icon name="grid" size="sm" />
                <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
              </router-link>

              <button
                type="button"
                data-testid="home-theme-toggle"
                @click="toggleColorMode"
                class="sp-focus-ring hidden rounded-full p-2 text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-900 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white sm:inline-flex"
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

    <!-- Main Editorial HUBU304Lidar Portal -->
    <main class="relative z-10 flex-1 px-4 pb-20 pt-8 sm:px-6 md:pt-12">
      <div class="mx-auto max-w-6xl space-y-14 md:space-y-20">
        <!-- OCULI-Inspired Dismissible Internal Notice Strip (localStorage persisted, non-commercial) -->
        <div
          v-if="!noticeDismissed"
          data-testid="home-notice-strip"
          role="region"
          :aria-label="st('home.notice.badge')"
          class="sp-home-notice mx-auto flex max-w-4xl flex-col gap-2 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-2"
        >
          <div class="flex items-center justify-between gap-2 sm:contents">
            <SpatialStatusPill
              tone="ok"
              size="xs"
              :pulse="true"
              :label="st('home.notice.badge')"
              class="shrink-0 sm:order-1"
            />
            <div class="flex shrink-0 items-center gap-1.5 sm:order-3">
              <a
                href="#guidelines"
                @click.prevent="scrollToGuidelines"
                class="sp-focus-ring inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-primary-700 transition-colors hover:bg-primary-500/12 dark:text-primary-200 dark:hover:bg-primary-400/15"
              >
                <span>{{ st('home.notice.action') }}</span>
                <Icon name="arrowRight" size="xs" />
              </a>
              <button
                type="button"
                data-testid="home-notice-dismiss"
                :title="st('home.notice.dismiss')"
                :aria-label="st('home.notice.dismiss')"
                @click="dismissNotice"
                class="sp-focus-ring inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-500 transition-all hover:bg-black/5 hover:text-slate-800 active:scale-95 dark:text-dark-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <Icon name="x" size="xs" />
              </button>
            </div>
          </div>
          <p class="min-w-0 text-xs leading-relaxed text-slate-700 dark:text-dark-100 sm:order-2 sm:flex-1">
            {{ st('home.notice.message') }}
          </p>
        </div>

        <!-- SECTION 1: HUBU304Lidar Internal Hero -->
        <section class="mx-auto max-w-3xl text-center">
          <!-- Dynamic Identity Eyebrow Pill -->
          <div class="mb-6 flex flex-wrap items-center justify-center gap-2">
            <SpatialStatusPill
              tone="ok"
              size="sm"
              :pulse="true"
              :title="siteSubtitle"
              class="max-w-full"
            >
              <span class="max-w-[240px] truncate sm:max-w-[360px]">{{ siteSubtitle }}</span>
            </SpatialStatusPill>
            <SpatialStatusPill
              tone="info"
              size="xs"
              :dot="false"
              mono
              :label="st('home.internalBadge')"
              class="hidden sm:inline-flex"
            />
          </div>

          <!-- Monumental Balanced Headline -->
          <h1
            class="lg-hero-title mx-auto max-w-3xl pb-1.5 text-4xl font-extrabold leading-[1.18] tracking-[-0.04em] sm:text-5xl md:text-6xl"
            style="word-break: keep-all; text-wrap: balance"
          >
            {{ st('home.heroTitle') }}
          </h1>

          <p
            class="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-dark-200 sm:text-lg"
            style="text-wrap: balance"
          >
            {{ st('home.heroDescription') }}
          </p>

          <!-- Sculpted Liquid Glass Primary & QuickStart CTAs -->
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <router-link
              :to="isAuthenticated ? dashboardPath : '/login'"
              class="lg-pill-btn lg-pill-btn-primary px-7 py-3 text-sm sm:text-base"
            >
              <span>{{ isAuthenticated ? t('home.goToDashboard') : st('home.memberLogin') }}</span>
              <Icon name="arrowRight" size="sm" />
            </router-link>

            <a
              v-if="docUrl"
              :href="docUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="lg-pill-btn lg-pill-btn-glass px-6 py-3 text-sm text-slate-800 dark:text-white sm:text-base"
            >
              <Icon name="book" size="sm" />
              <span>{{ t('home.viewDocs') }}</span>
            </a>

            <a
              v-else
              href="#quickstart"
              @click.prevent="scrollToQuickStart"
              class="lg-pill-btn lg-pill-btn-glass px-6 py-3 text-sm text-slate-800 dark:text-white sm:text-base"
            >
              <Icon name="terminal" size="sm" />
              <span>{{ st('home.quickStartBtn') }}</span>
            </a>
          </div>

          <!-- Copyable HUBU304Lidar Gateway Endpoint Capsule -->
          <div class="mt-7 flex justify-center">
            <LiquidGlassSurface
              variant="pill"
              tone="elevated"
              :interactive="false"
              data-testid="home-endpoint-bar"
              class="max-w-full px-3 py-1.5 sm:px-4"
            >
              <div class="flex max-w-full items-center gap-2 sm:gap-3">
                <SpatialStatusPill
                  tone="ok"
                  size="xs"
                  :pulse="true"
                  :label="st('home.endpointCaption')"
                  class="hidden shrink-0 sm:inline-flex"
                />
                <span class="hidden h-3.5 w-px bg-black/10 dark:bg-white/15 sm:inline-block" aria-hidden="true"></span>
                <code
                  data-testid="home-endpoint-url"
                  class="sp-tabular min-w-0 truncate font-mono text-xs font-semibold text-slate-800 dark:text-white sm:text-[13px]"
                  :title="gatewayBaseUrl"
                >
                  {{ gatewayBaseUrl }}
                </code>
                <button
                  type="button"
                  data-testid="home-copy-endpoint"
                  @click="copyGatewayEndpoint"
                  class="sp-focus-ring inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-500/12 px-2.5 py-1 text-[11px] font-semibold text-primary-700 transition-all hover:bg-primary-500/20 active:scale-95 dark:bg-primary-400/18 dark:text-primary-200 dark:hover:bg-primary-400/28"
                >
                  <Icon
                    :name="endpointCopied ? 'check' : 'copy'"
                    size="xs"
                    :class="endpointCopied ? 'text-emerald-500' : ''"
                  />
                  <span>{{ endpointCopied ? st('prism.endpointCopied') : st('prism.copyEndpoint') }}</span>
                </button>
              </div>
            </LiquidGlassSurface>
          </div>

          <!-- 3 Translucent Non-Commercial Capability Capsules -->
          <div class="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <LiquidGlassSurface
              v-for="tag in capabilityTags"
              :key="tag.key"
              variant="chip"
              :interactive="true"
              class="px-3.5 py-1.5"
            >
              <span class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-dark-100">
                <Icon :name="tag.icon" size="xs" :class="tag.colorClass" />
                <span>{{ tag.label }}</span>
              </span>
            </LiquidGlassSurface>
          </div>
        </section>

        <!-- SECTION 2: Interactive Unified Key -> Optical Prism Fan-Out + Live Protocol QuickStart -->
        <OpticalRoutingShowcase :site-name="siteName" :api-base-url="apiBaseUrl" />

        <!-- SECTION 3: HUBU304Lidar Member Onboarding Workflow + Internal Usage Guidelines -->
        <section class="space-y-8">
          <div class="mx-auto max-w-2xl text-center">
            <span
              class="inline-flex items-center rounded-full bg-primary-500/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-700 ring-1 ring-primary-500/20 dark:bg-primary-400/12 dark:text-primary-200 dark:ring-primary-400/25"
            >
              {{ st('home.onboarding.eyebrow') }}
            </span>
            <h2 class="mt-3 text-2xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white sm:text-3xl">
              {{ st('home.onboarding.title') }}
            </h2>
            <p
              class="mt-2 text-sm text-slate-600 dark:text-dark-200 sm:text-base"
              style="text-wrap: balance"
            >
              {{ st('home.onboarding.description') }}
            </p>
          </div>

          <!-- 3-Step Member Onboarding Spotlight Bento -->
          <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
            <SpatialBentoCard
              v-for="(step, idx) in onboardingSteps"
              :key="step.key"
              variant="glass"
              padding="lg"
              :spotlight="true"
              :interactive="true"
              class="group h-full"
            >
              <div class="mb-5 flex items-center justify-between">
                <span
                  class="flex h-11 w-11 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105"
                  :class="step.badgeClass"
                >
                  <Icon :name="step.icon" size="md" />
                </span>
                <span class="sp-tabular font-mono text-[11px] font-semibold tracking-widest text-slate-400 dark:text-dark-400">
                  0{{ idx + 1 }}
                </span>
              </div>
              <h3 class="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {{ step.title }}
              </h3>
              <p class="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-dark-200">
                {{ step.desc }}
              </p>
            </SpatialBentoCard>
          </div>

          <!-- Internal Usage Guidelines Architectural Bento Deck (zero nested backdrop-filter) -->
          <div
            id="guidelines"
            data-testid="home-guidelines-sheet"
            class="sp-guidelines-deck scroll-mt-24 space-y-5 p-6 sm:p-8"
          >
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-5 dark:border-white/[0.08]">
              <div class="flex items-center gap-3">
                <span
                  class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-300/30"
                >
                  <Icon name="shield" size="md" />
                </span>
                <div>
                  <h3 class="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                    {{ st('home.guidelines.title') }}
                  </h3>
                  <p
                    class="mt-0.5 text-xs text-slate-600 dark:text-dark-200 sm:text-sm"
                    style="text-wrap: balance"
                  >
                    {{ st('home.guidelines.subtitle') }}
                  </p>
                </div>
              </div>

              <SpatialStatusPill
                tone="ok"
                size="sm"
                :dot="false"
                mono
              >
                <template #icon>
                  <Icon name="beaker" size="xs" />
                </template>
                {{ st('home.guidelines.badge') }}
              </SpatialStatusPill>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SpatialBentoCard
                v-for="item in guidelineItems"
                :key="item.key"
                variant="glass"
                padding="md"
                :spotlight="true"
                :interactive="true"
                class="h-full"
              >
                <div class="flex items-start gap-3.5">
                  <span
                    class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1"
                    :class="item.badgeClass"
                  >
                    <Icon :name="item.icon" size="sm" />
                  </span>
                  <div class="min-w-0">
                    <h4 class="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                      {{ item.title }}
                    </h4>
                    <p class="mt-1 text-xs leading-relaxed text-slate-600 dark:text-dark-200 sm:text-[13px]">
                      {{ item.desc }}
                    </p>
                  </div>
                </div>
              </SpatialBentoCard>
            </div>
          </div>
        </section>

        <!-- SECTION 4: Closing HUBU304Lidar Member Portal Sheet -->
        <section>
          <LiquidGlassSurface
            variant="sheet"
            tone="elevated"
            :interactive="true"
            class="px-6 py-10 text-center sm:px-10 sm:py-12"
          >
            <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white/80 p-2 shadow-sm ring-1 ring-white/80 dark:bg-white/10 dark:ring-white/20">
              <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
              <PrismBrandMark v-else />
            </div>
            <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-300">
              {{ st('home.portal.eyebrow') }}
            </p>
            <h2
              class="lg-hero-title mx-auto mt-2 max-w-2xl pb-1.5 text-2xl font-extrabold leading-[1.2] tracking-[-0.03em] sm:text-3xl"
              style="text-wrap: balance"
            >
              {{ st('home.portal.title') }}
            </h2>
            <p
              data-testid="home-portal-description"
              class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-dark-200 sm:text-base"
            >
              {{ portalDescription }}
            </p>

            <div v-if="contactInfo" class="mt-4 flex justify-center">
              <div
                data-testid="home-contact-info"
                class="inline-flex max-w-full items-start gap-2 rounded-2xl border border-black/[0.06] bg-slate-50/85 px-4 py-2 text-left text-xs font-medium leading-relaxed text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-dark-100"
              >
                <Icon name="mail" size="xs" class="mt-0.5 shrink-0 text-primary-600 dark:text-primary-300" />
                <span class="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{{ st('home.portal.contactPrefix') }}: {{ contactInfo }}</span>
              </div>
            </div>

            <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                class="lg-pill-btn lg-pill-btn-primary px-7 py-3 text-sm sm:text-base"
              >
                <span>{{ isAuthenticated ? t('home.goToDashboard') : st('home.memberLogin') }}</span>
                <Icon name="arrowRight" size="sm" />
              </router-link>

              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="lg-pill-btn lg-pill-btn-glass px-6 py-3 text-sm text-slate-800 dark:text-white sm:text-base"
              >
                <Icon name="book" size="sm" />
                <span>{{ t('home.viewDocs') }}</span>
              </a>
            </div>
          </LiquidGlassSurface>
        </section>
      </div>
    </main>

    <!-- Minimalist Internal HUBU304Lidar Footer -->
    <footer class="relative z-10 border-t border-black/[0.06] px-4 py-6 dark:border-white/[0.08] sm:px-6">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-dark-400">
        <div class="flex flex-wrap items-center gap-2">
          <span class="flex h-5 w-5 items-center justify-center overflow-hidden rounded-full">
            <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="h-full w-full object-contain" />
            <PrismBrandMark v-else />
          </span>
          <span class="font-medium text-slate-700 dark:text-dark-200">{{ siteName }}</span>
          <span class="opacity-45">·</span>
          <span>{{ st('home.footer.internalNotice') }}</span>
        </div>

        <div v-if="docUrl || showModelPlazaEntry" class="flex flex-wrap items-center gap-4">
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            {{ t('home.docs') }}
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            {{ t('nav.modelPlaza') }}
          </router-link>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore, useAuthStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import LiquidGlassControlCenter from '../../components/LiquidGlassControlCenter.vue'
import LiquidGlassSurface from '../../components/LiquidGlassSurface.vue'
import PrismBrandMark from '../../components/PrismBrandMark.vue'
import OpticalRoutingShowcase from '../../components/OpticalRoutingShowcase.vue'
import SpatialStageBackdrop from '../../components/SpatialStageBackdrop.vue'
import { SpatialBentoCard, SpatialStatusPill } from '../../components/primitives'
import { initColorMode, useColorMode } from '../../composables/useColorMode'
import { usePerformanceMode } from '../../composables/usePerformanceMode'
import { useSpatialI18n } from '../../locales'
import { copyTextToClipboard, normalizeGatewayBaseUrl } from '../../utils/gateway'

const NOTICE_STORAGE_KEY = 'hubu304lidar_home_notice_dismissed_v1'

function readNoticeDismissed(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false
  try {
    return localStorage.getItem(NOTICE_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const { t } = useI18n()
const { st } = useSpatialI18n()
const authStore = useAuthStore()
const appStore = useAppStore()
const { isDark, toggleColorMode } = useColorMode()
const { liteMode } = usePerformanceMode()

const noticeDismissed = ref<boolean>(readNoticeDismissed())
const endpointCopied = ref(false)
let endpointCopyTimer: ReturnType<typeof setTimeout> | null = null

const siteName = computed(
  () => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'HUBU304Lidar'
)
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true
  })
)
const siteSubtitle = computed(
  () => appStore.cachedPublicSettings?.site_subtitle || st('home.defaultSubtitle')
)
const apiBaseUrl = computed(
  () => appStore.cachedPublicSettings?.api_base_url || appStore.apiBaseUrl || ''
)
const gatewayBaseUrl = computed(() => normalizeGatewayBaseUrl(apiBaseUrl.value))
const docUrl = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || '')
)
const contactInfo = computed(() =>
  (appStore.cachedPublicSettings?.contact_info ?? appStore.contactInfo ?? '').trim()
)
const registrationEnabled = computed(
  () => appStore.cachedPublicSettings?.registration_enabled === true
)
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(
  () => appStore.cachedPublicSettings?.compact_home_enabled === true
)
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))

const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

const isAuthenticated = computed(() => authStore.isAuthenticated)
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value)
)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => (isAdmin.value ? '/admin/dashboard' : '/dashboard'))
const portalDescription = computed(() => {
  if (isAuthenticated.value) return st('home.portal.descriptionAuthed')
  return registrationEnabled.value
    ? st('home.portal.descriptionOpen')
    : st('home.portal.descriptionClosed')
})
const userInitial = computed(() => {
  const user = authStore.user
  if (!user || !user.email) return ''
  return user.email.charAt(0).toUpperCase()
})

const capabilityTags = computed(() => [
  {
    key: 'internalResearch',
    icon: 'beaker' as const,
    label: st('home.tags.internalResearch'),
    colorClass: 'text-emerald-600 dark:text-emerald-300'
  },
  {
    key: 'unifiedProtocol',
    icon: 'swap' as const,
    label: st('home.tags.unifiedProtocol'),
    colorClass: 'text-primary-600 dark:text-primary-300'
  },
  {
    key: 'memberQuota',
    icon: 'shield' as const,
    label: st('home.tags.memberQuota'),
    colorClass: 'text-amber-600 dark:text-amber-300'
  }
])

const onboardingSteps = computed(() => [
  {
    key: 'account',
    icon: 'user' as const,
    title: st('home.onboarding.steps.accountTitle'),
    desc: registrationEnabled.value
      ? st('home.onboarding.steps.accountDescOpen')
      : st('home.onboarding.steps.accountDescClosed'),
    badgeClass:
      'bg-primary-500/12 text-primary-600 ring-primary-500/25 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-300/30'
  },
  {
    key: 'key',
    icon: 'key' as const,
    title: st('home.onboarding.steps.keyTitle'),
    desc: st('home.onboarding.steps.keyDesc'),
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-300/30'
  },
  {
    key: 'connect',
    icon: 'terminal' as const,
    title: st('home.onboarding.steps.connectTitle'),
    desc: st('home.onboarding.steps.connectDesc'),
    badgeClass:
      'bg-amber-500/12 text-amber-600 ring-amber-500/25 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-300/30'
  }
])

const guidelineItems = computed(() => [
  {
    key: 'nonCommercial',
    icon: 'beaker' as const,
    title: st('home.guidelines.items.nonCommercial.title'),
    desc: st('home.guidelines.items.nonCommercial.desc'),
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-300/30'
  },
  {
    key: 'keySecurity',
    icon: 'lock' as const,
    title: st('home.guidelines.items.keySecurity.title'),
    desc: st('home.guidelines.items.keySecurity.desc'),
    badgeClass:
      'bg-primary-500/12 text-primary-600 ring-primary-500/25 dark:bg-primary-400/15 dark:text-primary-200 dark:ring-primary-300/30'
  },
  {
    key: 'fairQuota',
    icon: 'cpu' as const,
    title: st('home.guidelines.items.fairQuota.title'),
    desc: st('home.guidelines.items.fairQuota.desc'),
    badgeClass:
      'bg-amber-500/12 text-amber-600 ring-amber-500/25 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-300/30'
  },
  {
    key: 'dataCompliance',
    icon: 'shield' as const,
    title: st('home.guidelines.items.dataCompliance.title'),
    desc: st('home.guidelines.items.dataCompliance.desc'),
    badgeClass:
      'bg-violet-500/12 text-violet-600 ring-violet-500/25 dark:bg-violet-400/15 dark:text-violet-200 dark:ring-violet-300/30'
  }
])

function dismissNotice() {
  noticeDismissed.value = true
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(NOTICE_STORAGE_KEY, '1')
  } catch {
    // Ignore storage quota or restricted-context failures
  }
}

async function copyGatewayEndpoint() {
  const ok = await copyTextToClipboard(gatewayBaseUrl.value)
  if (!ok) {
    endpointCopied.value = false
    return
  }
  endpointCopied.value = true
  if (endpointCopyTimer) clearTimeout(endpointCopyTimer)
  endpointCopyTimer = setTimeout(() => {
    endpointCopied.value = false
  }, 1800)
}

function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView({
    behavior: liteMode.value ? 'auto' : 'smooth',
    block: 'start'
  })
}

function scrollToQuickStart() {
  scrollToSection('quickstart')
}

function scrollToGuidelines() {
  scrollToSection('guidelines')
}

onMounted(() => {
  initColorMode()
  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
})

onBeforeUnmount(() => {
  if (endpointCopyTimer) clearTimeout(endpointCopyTimer)
})
</script>

<style>
.sp-home-notice {
  border-radius: var(--radius-panel);
  background: var(--sp-chrome-fill);
  border: 1px solid var(--sp-chrome-border);
  box-shadow: var(--sp-chrome-shadow);
  -webkit-backdrop-filter: var(--lg-filter-chrome);
  backdrop-filter: var(--lg-filter-chrome);
}

.sp-guidelines-deck {
  border-radius: var(--radius-surface);
  border: 1px solid var(--sp-hairline);
  background: rgba(255, 255, 255, 0.34);
  box-shadow: var(--shadow-resting);
}

.dark .sp-guidelines-deck {
  background: rgba(15, 23, 42, 0.3);
}

html[data-ui-effects='lite'] .sp-home-notice,
html.ui-lite-mode .sp-home-notice {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background: var(--lite-surface);
  border-color: var(--lite-border);
  box-shadow: var(--shadow-resting);
}

html[data-ui-effects='lite'] .sp-guidelines-deck,
html.ui-lite-mode .sp-guidelines-deck {
  background: var(--lite-surface-sunken);
  border-color: var(--lite-border);
  box-shadow: none;
}
</style>
