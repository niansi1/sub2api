<template>
  <section id="quickstart" class="scroll-mt-24 space-y-6">
    <!-- Section Heading -->
    <div class="mx-auto max-w-2xl text-center">
      <h2 class="text-2xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white sm:text-3xl">
        {{ t('home.providers.title') }}
      </h2>
      <p class="mt-2 text-sm text-slate-600 dark:text-dark-200 sm:text-base">
        {{ t('home.providers.description') }}
      </p>
    </div>

    <!-- Optical Key -> Prism Fan-Out Stage -->
    <div class="relative mx-auto max-w-5xl">
      <!-- Top Unified Key Lens Capsule -->
      <div class="flex justify-center">
        <LiquidGlassSurface
          variant="pill"
          tone="elevated"
          :interactive="true"
          class="px-5 py-2.5"
        >
          <div class="flex items-center gap-3">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-full bg-primary-500/15 text-primary-600 ring-1 ring-primary-500/30 dark:bg-primary-400/20 dark:text-primary-200 dark:ring-primary-300/35"
            >
              <Icon name="key" size="sm" />
            </span>
            <span class="text-xs font-semibold tracking-tight text-slate-900 dark:text-white sm:text-sm">
              {{ st('prism.oneKeyLabel') }}
            </span>
            <code
              class="hidden rounded-full bg-black/[0.05] px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-white/[0.08] dark:text-dark-200 sm:inline-block"
            >
              sk-prism-••••••••
            </code>
          </div>
        </LiquidGlassSurface>
      </div>

      <!-- Pure-SVG Optical Refraction Fan-Out Beams (Desktop, aligned 1:1 with 4-col grid centers: 12.5% / 37.5% / 62.5% / 87.5%) -->
      <div class="pointer-events-none relative mx-auto hidden h-14 w-full lg:block" aria-hidden="true">
        <span
          class="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-400 shadow-[0_0_10px_rgb(var(--color-primary-400))]"
        ></span>
        <svg viewBox="0 0 800 56" fill="none" class="h-full w-full overflow-visible" preserveAspectRatio="none">
          <defs>
            <linearGradient :id="`beam-active-${uid}`" x1="400" y1="0" x2="400" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="rgb(var(--color-primary-400))" stop-opacity="0.98" />
              <stop offset="100%" stop-color="rgb(var(--lg-accent-3-rgb))" stop-opacity="0.9" />
            </linearGradient>
          </defs>
          <path
            v-for="beam in beamPaths"
            :key="beam.id"
            :d="beam.d"
            :stroke="isCardHighlighted(beam.id) ? `url(#beam-active-${uid})` : 'currentColor'"
            :stroke-width="isCardHighlighted(beam.id) ? 2.4 : 1.15"
            vector-effect="non-scaling-stroke"
            :class="
              isCardHighlighted(beam.id)
                ? 'transition-all duration-300'
                : 'text-slate-400/35 transition-all duration-300 dark:text-white/15'
            "
            stroke-linecap="round"
          />
        </svg>
      </div>

      <!-- Compact Vertical Stem (Mobile / Tablet) -->
      <div class="my-2.5 flex justify-center lg:hidden" aria-hidden="true">
        <span class="h-6 w-px bg-gradient-to-b from-primary-400/80 to-transparent"></span>
      </div>

      <!-- 4 Sculpted Liquid Glass Provider Cards -->
      <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="item in providers"
          :key="item.id"
          type="button"
          :data-testid="`provider-card-${item.id}`"
          :aria-pressed="activeProvider === item.id"
          class="group block w-full text-left focus:outline-none"
          @click="selectProvider(item.id)"
          @mouseenter="hoveredProvider = item.id"
          @mouseleave="hoveredProvider = null"
        >
          <LiquidGlassSurface
            variant="card"
            :tone="activeProvider === item.id ? 'elevated' : 'default'"
            :interactive="true"
            :elastic="true"
            class="h-full p-4 transition-all duration-200"
            :class="
              activeProvider === item.id
                ? 'ring-2 ring-primary-500/50 dark:ring-primary-400/60'
                : ''
            "
          >
            <div class="flex items-start justify-between gap-2">
              <span
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-sm ring-1 ring-black/[0.06] transition-transform duration-200 group-hover:scale-105 dark:bg-white/[0.08] dark:ring-white/15"
              >
                <ProviderGlyph :provider="item.id" size="md" />
              </span>
              <span
                class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                :class="
                  activeProvider === item.id
                    ? 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30'
                    : 'bg-black/[0.04] text-slate-600 dark:bg-white/[0.06] dark:text-dark-200'
                "
              >
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                <span>{{ t('home.providers.supported') }}</span>
              </span>
            </div>

            <div class="mt-3.5">
              <p class="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                {{ item.name }}
              </p>
              <p class="mt-1 truncate font-mono text-[11px] text-slate-500 dark:text-dark-300">
                {{ st(`prism.providerProtocols.${item.id}`) }}
              </p>
            </div>
          </LiquidGlassSurface>
        </button>
      </div>

      <!-- Ecosystem Footer Pill -->
      <div class="mt-4 flex justify-center">
        <span
          class="inline-flex items-center gap-2 rounded-full bg-white/60 px-3.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-black/[0.06] dark:bg-white/[0.05] dark:text-dark-200 dark:ring-white/12"
        >
          <ProviderGlyph provider="grok" size="sm" />
          <span>{{ st('prism.moreEcosystem') }}</span>
        </span>
      </div>
    </div>

    <!-- Interactive Multi-Protocol QuickStart Glass Terminal -->
    <div class="terminal-container mx-auto max-w-4xl pt-2">
      <LiquidGlassSurface variant="sheet" tone="elevated" :interactive="false" class="overflow-hidden p-2 sm:p-2.5">
        <!-- Top Protocol Tab Strip + Copy Action -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 px-2.5 pb-2.5 pt-1 sm:px-3"
        >
          <div
            class="inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl bg-black/[0.045] p-1 ring-1 ring-black/[0.05] dark:bg-white/[0.06] dark:ring-white/10 sm:rounded-full"
            role="tablist"
            :aria-label="st('prism.quickStartTitle')"
          >
            <button
              v-for="tab in protocolTabs"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="activeProtocol === tab.id"
              :data-testid="`quickstart-tab-${tab.id}`"
              @click="selectProtocol(tab.id)"
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200"
              :class="
                activeProtocol === tab.id
                  ? 'bg-white text-slate-950 shadow-sm ring-1 ring-black/[0.06] dark:bg-primary-400/25 dark:text-white dark:ring-primary-300/40'
                  : 'text-slate-600 hover:text-slate-900 dark:text-dark-200 dark:hover:text-white'
              "
            >
              <ProviderGlyph :provider="tab.id" size="sm" />
              <span>{{ tab.label }}</span>
            </button>
          </div>

          <div class="flex items-center gap-2">
            <span
              class="hidden rounded-full bg-black/[0.04] px-2.5 py-1 font-mono text-[10px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-dark-200 md:inline-flex"
            >
              {{ activeSample.endpoint }}
            </span>
            <button
              type="button"
              data-testid="quickstart-copy-btn"
              @click="copySnippet"
              class="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm ring-1 ring-black/[0.08] transition-all hover:bg-white active:scale-95 dark:bg-white/[0.1] dark:text-white dark:ring-white/15 dark:hover:bg-white/[0.16]"
            >
              <Icon :name="copied ? 'check' : 'copy'" size="xs" :class="copied ? 'text-emerald-500' : ''" />
              <span>{{ copied ? st('prism.copied') : st('prism.copyCommand') }}</span>
            </button>
          </div>
        </div>

        <!-- Obsidian Code Stage -->
        <div
          class="overflow-hidden rounded-[22px] border border-slate-900/10 bg-[#0b1220] text-slate-100 shadow-inner dark:border-white/[0.08] dark:bg-[#050912]/90"
        >
          <!-- Window Chrome Bar -->
          <div class="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
            <div class="flex items-center gap-2">
              <span class="h-2.5 w-2.5 rounded-full bg-rose-400/80"></span>
              <span class="h-2.5 w-2.5 rounded-full bg-amber-300/80"></span>
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-400/80"></span>
              <span class="ml-2 font-mono text-[11px] text-slate-400">
                {{ siteName.toLowerCase() }} / {{ activeSample.filename }}
              </span>
            </div>
            <span class="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span>{{ st('prism.protocolNative') }}</span>
            </span>
          </div>

          <!-- Highlighted Command Block -->
          <div class="overflow-x-auto px-4 py-4 sm:px-5 sm:py-5">
            <pre
              data-testid="quickstart-code"
              class="m-0 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]"
            ><code><span class="text-sky-400">curl</span> <span class="text-emerald-300">{{ fullEndpointUrl }}</span> \
<template v-for="(header, idx) in activeSample.headers" :key="idx">  <span class="text-violet-300">-H</span> <span class="text-amber-200">"{{ header }}"</span> \
</template>  <span class="text-violet-300">-d</span> <span class="text-sky-200">'{{ activeSample.body }}'</span></code></pre>
          </div>

          <!-- Protocol Capability Ribbon -->
          <div class="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-white/[0.02] px-4 py-2.5 font-mono text-[11px] text-slate-400 sm:px-5">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span class="inline-flex items-center gap-1.5">
                <span class="h-1.5 w-1.5 rounded-full bg-sky-400"></span>
                <span>{{ st('prism.streamingReady') }}</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                <span>{{ st('prism.promptCaching') }}</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="h-1.5 w-1.5 rounded-full bg-violet-400"></span>
                <span>{{ st('prism.sessionAffinity') }}</span>
              </span>
            </div>
            <span class="text-[10px] text-slate-500">
              {{ normalizedRoot.toLowerCase().startsWith('http://') ? 'HTTP' : 'HTTPS · TLS 1.3' }}
            </span>
          </div>
        </div>
      </LiquidGlassSurface>
    </div>
  </section>
</template>

<script lang="ts">
let nextShowcaseUid = 0
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import LiquidGlassSurface from './LiquidGlassSurface.vue'
import ProviderGlyph from './ProviderGlyph.vue'
import { useSpatialI18n } from '../locales'
import { copyTextToClipboard, normalizeGatewayBaseUrl } from '../utils/gateway'

type ProviderCardId = 'claude' | 'gpt' | 'gemini' | 'antigravity'
type ProtocolTabId = ProviderCardId

interface ProtocolSample {
  id: ProtocolTabId
  label: string
  filename: string
  endpoint: string
  headers: string[]
  body: string
}

const props = defineProps<{
  siteName: string
  apiBaseUrl?: string
}>()

const { t } = useI18n()
const { st } = useSpatialI18n()

const uid = `qs-${++nextShowcaseUid}`
const activeProvider = ref<ProviderCardId>('claude')
const activeProtocol = ref<ProtocolTabId>('claude')
const hoveredProvider = ref<ProviderCardId | null>(null)
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const providers = computed(() => [
  { id: 'claude' as const, name: t('home.providers.claude') },
  { id: 'gpt' as const, name: 'GPT' },
  { id: 'gemini' as const, name: t('home.providers.gemini') },
  { id: 'antigravity' as const, name: t('home.providers.antigravity') }
])

const beamPaths: Array<{ id: ProviderCardId; d: string }> = [
  { id: 'claude', d: 'M400 2 C400 30, 100 18, 100 54' },
  { id: 'gpt', d: 'M400 2 C400 28, 300 22, 300 54' },
  { id: 'gemini', d: 'M400 2 C400 28, 500 22, 500 54' },
  { id: 'antigravity', d: 'M400 2 C400 30, 700 18, 700 54' }
]

const protocolTabs: ProtocolSample[] = [
  {
    id: 'claude',
    label: 'Claude',
    filename: 'claude-messages.sh',
    endpoint: '/v1/messages',
    headers: [
      'x-api-key: YOUR_API_KEY',
      'anthropic-version: 2023-06-01',
      'content-type: application/json'
    ],
    body: JSON.stringify(
      {
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages: [{ role: 'user', content: 'Hello! Summarize this in one sentence.' }]
      },
      null,
      2
    )
  },
  {
    id: 'gpt',
    label: 'GPT',
    filename: 'openai-chat.sh',
    endpoint: '/v1/chat/completions',
    headers: ['Authorization: Bearer YOUR_API_KEY', 'content-type: application/json'],
    body: JSON.stringify(
      {
        model: 'gpt-5',
        messages: [{ role: 'user', content: 'Hello! Summarize this in one sentence.' }]
      },
      null,
      2
    )
  },
  {
    id: 'gemini',
    label: 'Gemini',
    filename: 'gemini-generate.sh',
    endpoint: '/v1beta/models/gemini-2.5-pro:generateContent',
    headers: ['x-goog-api-key: YOUR_API_KEY', 'content-type: application/json'],
    body: JSON.stringify(
      {
        contents: [{ parts: [{ text: 'Hello! Summarize this in one sentence.' }] }]
      },
      null,
      2
    )
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    filename: 'antigravity-messages.sh',
    endpoint: '/antigravity/v1/messages',
    headers: [
      'x-api-key: YOUR_API_KEY',
      'anthropic-version: 2023-06-01',
      'content-type: application/json'
    ],
    body: JSON.stringify(
      {
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages: [{ role: 'user', content: 'Hello! Summarize this in one sentence.' }]
      },
      null,
      2
    )
  }
]

const normalizedRoot = computed(() => normalizeGatewayBaseUrl(props.apiBaseUrl))

const activeSample = computed<ProtocolSample>(
  () => protocolTabs.find((tab) => tab.id === activeProtocol.value) ?? protocolTabs[0]
)

const fullEndpointUrl = computed(() => `${normalizedRoot.value}${activeSample.value.endpoint}`)

const rawSnippet = computed(() => {
  const headerLines = activeSample.value.headers.map((h) => `  -H "${h}" \\`).join('\n')
  return `curl ${fullEndpointUrl.value} \\\n${headerLines}\n  -d '${activeSample.value.body}'`
})

function isCardHighlighted(id: ProviderCardId): boolean {
  return hoveredProvider.value ? hoveredProvider.value === id : activeProvider.value === id
}

function selectProvider(id: ProviderCardId) {
  activeProvider.value = id
  activeProtocol.value = id
}

function selectProtocol(id: ProtocolTabId) {
  activeProtocol.value = id
  activeProvider.value = id
}

async function copySnippet() {
  const ok = await copyTextToClipboard(rawSnippet.value)
  if (!ok) {
    copied.value = false
    return
  }
  copied.value = true
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 1800)
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>
