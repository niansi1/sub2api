<template>
  <section id="quickstart" class="scroll-mt-24 space-y-6">
    <!-- Section Heading -->
    <div class="mx-auto max-w-2xl text-center">
      <h2 class="text-2xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white sm:text-3xl">
        {{ st('home.routing.title') }}
      </h2>
      <p
        class="mt-2 text-sm text-slate-600 dark:text-dark-200 sm:text-base"
        style="text-wrap: balance"
      >
        {{ st('home.routing.description') }}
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
              {{ st('home.routing.oneKeyLabel') }}
            </span>
            <code
              class="hidden rounded-full bg-black/[0.05] px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-white/[0.08] dark:text-dark-200 sm:inline-block"
            >
              {{ st('home.routing.keyPlaceholder') }}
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

      <!-- 4 Interactive OCULI Spotlight + Tilt Provider Bento Cards -->
      <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <SpatialBentoCard
          v-for="item in providers"
          :key="item.id"
          as="button"
          type="button"
          :data-testid="`provider-card-${item.id}`"
          :aria-pressed="activeProvider === item.id"
          :variant="activeProvider === item.id ? 'elevated' : 'glass'"
          padding="sm"
          :spotlight="true"
          :tilt="true"
          :max-tilt-deg="4"
          :interactive="true"
          class="sp-focus-ring group h-full w-full cursor-pointer items-stretch text-left"
          :class="
            activeProvider === item.id
              ? 'ring-2 ring-primary-500/55 dark:ring-primary-400/60'
              : ''
          "
          @click="selectProvider(item.id)"
          @mouseenter="hoveredProvider = item.id"
          @mouseleave="hoveredProvider = null"
        >
          <div class="flex w-full items-start justify-between gap-2">
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-sm ring-1 ring-black/[0.06] transition-transform duration-200 group-hover:scale-105 dark:bg-white/[0.08] dark:ring-white/15"
            >
              <ProviderGlyph :provider="item.id" size="md" />
            </span>
            <SpatialStatusPill
              :tone="activeProvider === item.id ? 'ok' : 'neutral'"
              size="xs"
              :pulse="activeProvider === item.id"
              :label="st('home.routing.statusReady')"
            />
          </div>

          <div class="mt-3.5 w-full">
            <p class="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              {{ item.name }}
            </p>
            <p class="mt-1 truncate font-mono text-[11px] text-slate-500 dark:text-dark-300">
              {{ st(`prism.providerProtocols.${item.id}`) }}
            </p>
          </div>
        </SpatialBentoCard>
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
        <!-- Top Protocol Segmented Control + Target Badge + Copy Action -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 px-2 pb-2.5 pt-1 sm:px-3"
        >
          <div class="max-w-full overflow-x-auto pb-0.5">
            <SpatialSegmentedControl
              :model-value="activeProtocol"
              :options="protocolSegmentOptions"
              size="sm"
              :aria-label="st('prism.quickStartTitle')"
              @update:model-value="handleProtocolChange"
            >
              <template #option="{ option, active }">
                <span
                  :data-testid="`quickstart-tab-${option.value}`"
                  :aria-selected="active ? 'true' : 'false'"
                  class="inline-flex items-center gap-1.5"
                >
                  <ProviderGlyph :provider="option.value as ProviderCardId" size="sm" />
                  <span>{{ option.label }}</span>
                </span>
              </template>
            </SpatialSegmentedControl>
          </div>

          <div class="flex items-center gap-2">
            <span
              data-testid="quickstart-target-badge"
              :title="activeTargetTitle"
              class="sp-tabular hidden max-w-[230px] truncate rounded-full bg-black/[0.04] px-2.5 py-1 font-mono text-[10px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-dark-200 lg:inline-block"
            >
              {{ activeTargetBadge }}
            </span>
            <button
              type="button"
              data-testid="quickstart-copy-btn"
              @click="copySnippet"
              class="sp-focus-ring inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm ring-1 ring-black/[0.08] transition-all hover:bg-white active:scale-95 dark:bg-white/[0.1] dark:text-white dark:ring-white/15 dark:hover:bg-white/[0.16]"
            >
              <Icon :name="copied ? 'check' : 'copy'" size="xs" :class="copied ? 'text-emerald-500' : ''" />
              <span>{{ copied ? st('prism.copied') : copyButtonLabel }}</span>
            </button>
          </div>
        </div>

        <!-- Obsidian Code Stage -->
        <div
          class="overflow-hidden rounded-[22px] border border-slate-900/10 bg-[#0b1220] text-slate-100 shadow-inner dark:border-white/[0.08] dark:bg-[#050912]/90"
        >
          <!-- Window Chrome Bar + Format Segmented Control -->
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-2.5">
            <div class="flex min-w-0 items-center gap-2">
              <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-400/80"></span>
              <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-300/80"></span>
              <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400/80"></span>
              <span class="ml-1.5 truncate font-mono text-[11px] text-slate-400">
                {{ siteName.toLowerCase() }} / {{ activeFilename }}
              </span>
            </div>

            <div class="sp-code-format-control">
              <SpatialSegmentedControl
                :model-value="activeFormat"
                :options="formatSegmentOptions"
                size="sm"
                :aria-label="st('home.routing.formatAriaLabel')"
                @update:model-value="handleFormatChange"
              >
                <template #option="{ option, active }">
                  <span
                    :data-testid="`quickstart-format-${option.value}`"
                    :aria-selected="active ? 'true' : 'false'"
                  >
                    {{ option.label }}
                  </span>
                </template>
              </SpatialSegmentedControl>
            </div>
          </div>

          <!-- Highlighted Command Block -->
          <div class="overflow-x-auto px-4 py-4 sm:px-5 sm:py-5">
            <pre
              v-if="activeFormat === 'curl'"
              data-testid="quickstart-code"
              class="m-0 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]"
            ><code><span class="text-sky-400">curl</span> <span class="text-emerald-300">{{ fullEndpointUrl }}</span> \
<template v-for="(header, idx) in activeSample.headers" :key="idx">  <span class="text-violet-300">-H</span> <span class="text-amber-200">"{{ header }}"</span> \
</template>  <span class="text-violet-300">-d</span> <span class="text-sky-200">'{{ activeSample.body }}'</span></code></pre>

            <pre
              v-else-if="activeFormat === 'python'"
              data-testid="quickstart-code"
              class="m-0 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]"
            ><code><template v-for="(line, lineIdx) in pythonTokenLines" :key="lineIdx"><span v-for="(tok, tokIdx) in line" :key="tokIdx" :class="tok.cls">{{ tok.text }}</span>{{ lineIdx < pythonTokenLines.length - 1 ? '\n' : '' }}</template></code></pre>

            <pre
              v-else
              data-testid="quickstart-code"
              class="m-0 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]"
            ><code><template v-for="(line, idx) in envLines" :key="idx"><span v-if="line.kind === 'comment'" class="text-slate-500">{{ line.text }}</span><template v-else-if="line.kind === 'export'"><span class="text-violet-300">export</span> <span class="text-sky-300">{{ line.name }}</span>=<span class="text-emerald-300">{{ line.value }}</span></template><span v-else class="text-amber-200">{{ line.text }}</span>{{ idx < envLines.length - 1 ? '\n' : '' }}</template></code></pre>
          </div>

          <!-- Protocol Capability Ribbon -->
          <div class="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-white/[0.02] px-4 py-2.5 font-mono text-[11px] text-slate-400 sm:px-5">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span class="inline-flex items-center gap-1.5 text-emerald-300">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                <span>{{ st('prism.protocolNative') }}</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="h-1.5 w-1.5 rounded-full bg-sky-400"></span>
                <span>{{ st('prism.streamingReady') }}</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="h-1.5 w-1.5 rounded-full bg-amber-300"></span>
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
import {
  SpatialBentoCard,
  SpatialSegmentedControl,
  SpatialStatusPill,
  type SpatialSegmentedOption,
  type SpatialSegmentedValue
} from './primitives'
import { useSpatialI18n } from '../locales'
import { copyTextToClipboard, normalizeGatewayBaseUrl } from '../utils/gateway'

type ProviderCardId = 'claude' | 'gpt' | 'gemini' | 'antigravity'
type ProtocolTabId = ProviderCardId
type SnippetFormatId = 'curl' | 'python' | 'env'

interface ProtocolSample {
  id: ProtocolTabId
  label: string
  curlFile: string
  pythonFile: string
  envFile: string
  endpoint: string
  headers: string[]
  body: string
}

type EnvLine =
  | { kind: 'comment'; text: string }
  | { kind: 'export'; name: string; value: string }
  | { kind: 'cmd'; text: string }

interface CodeToken {
  text: string
  cls?: string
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
const activeFormat = ref<SnippetFormatId>('curl')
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

const SAMPLE_PROMPT = 'Summarize the main contribution of this paper in one sentence.'

const protocolTabs: ProtocolSample[] = [
  {
    id: 'claude',
    label: 'Claude',
    curlFile: 'claude-messages.sh',
    pythonFile: 'claude_example.py',
    envFile: 'claude-code.env',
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
        messages: [{ role: 'user', content: SAMPLE_PROMPT }]
      },
      null,
      2
    )
  },
  {
    id: 'gpt',
    label: 'GPT',
    curlFile: 'openai-chat.sh',
    pythonFile: 'openai_example.py',
    envFile: 'openai-cli.env',
    endpoint: '/v1/chat/completions',
    headers: ['Authorization: Bearer YOUR_API_KEY', 'content-type: application/json'],
    body: JSON.stringify(
      {
        model: 'gpt-5',
        messages: [{ role: 'user', content: SAMPLE_PROMPT }]
      },
      null,
      2
    )
  },
  {
    id: 'gemini',
    label: 'Gemini',
    curlFile: 'gemini-generate.sh',
    pythonFile: 'gemini_example.py',
    envFile: 'gemini-cli.env',
    endpoint: '/v1beta/models/gemini-2.5-pro:generateContent',
    headers: ['x-goog-api-key: YOUR_API_KEY', 'content-type: application/json'],
    body: JSON.stringify(
      {
        contents: [{ parts: [{ text: SAMPLE_PROMPT }] }]
      },
      null,
      2
    )
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    curlFile: 'antigravity-messages.sh',
    pythonFile: 'antigravity_example.py',
    envFile: 'antigravity.env',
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
        messages: [{ role: 'user', content: SAMPLE_PROMPT }]
      },
      null,
      2
    )
  }
]

const protocolSegmentOptions = computed<ReadonlyArray<SpatialSegmentedOption<ProtocolTabId>>>(() =>
  protocolTabs.map((tab) => ({
    value: tab.id,
    label: tab.label
  }))
)

const formatSegmentOptions = computed<ReadonlyArray<SpatialSegmentedOption<SnippetFormatId>>>(() => [
  { value: 'curl', label: st('home.routing.formatCurl') },
  { value: 'python', label: st('home.routing.formatPython') },
  { value: 'env', label: st('home.routing.formatEnv') }
])

const normalizedRoot = computed(() => normalizeGatewayBaseUrl(props.apiBaseUrl))

const activeSample = computed<ProtocolSample>(
  () => protocolTabs.find((tab) => tab.id === activeProtocol.value) ?? protocolTabs[0]
)

const activeFilename = computed(() => {
  if (activeFormat.value === 'python') return activeSample.value.pythonFile
  if (activeFormat.value === 'env') return activeSample.value.envFile
  return activeSample.value.curlFile
})

const copyButtonLabel = computed(() => {
  if (activeFormat.value === 'python') return st('home.routing.copyPython')
  if (activeFormat.value === 'env') return st('home.routing.copyEnv')
  return st('prism.copyCommand')
})

const sdkBasePath = computed(() => {
  switch (activeSample.value.id) {
    case 'gpt':
      return '/v1'
    case 'antigravity':
      return '/antigravity'
    case 'claude':
    case 'gemini':
    default:
      return '/'
  }
})

const activeTargetBadge = computed(() =>
  activeFormat.value === 'curl' ? activeSample.value.endpoint : `base_url: ${sdkBasePath.value}`
)

const activeTargetTitle = computed(() =>
  activeFormat.value === 'curl'
    ? fullEndpointUrl.value
    : `${normalizedRoot.value}${sdkBasePath.value === '/' ? '' : sdkBasePath.value}`
)

const fullEndpointUrl = computed(() => `${normalizedRoot.value}${activeSample.value.endpoint}`)

const curlSnippet = computed(() => {
  const headerLines = activeSample.value.headers.map((h) => `  -H "${h}" \\`).join('\n')
  return `curl ${fullEndpointUrl.value} \\\n${headerLines}\n  -d '${activeSample.value.body}'`
})

const pythonSnippet = computed(() => {
  const root = normalizedRoot.value
  switch (activeSample.value.id) {
    case 'gpt':
      return [
        'from openai import OpenAI',
        '',
        'client = OpenAI(',
        `    base_url="${root}/v1",`,
        '    api_key="YOUR_API_KEY",',
        ')',
        'resp = client.chat.completions.create(',
        '    model="gpt-5",',
        `    messages=[{"role": "user", "content": "${SAMPLE_PROMPT}"}],`,
        ')',
        'print(resp.choices[0].message.content)'
      ].join('\n')
    case 'gemini':
      return [
        'from google import genai',
        '',
        'client = genai.Client(',
        '    api_key="YOUR_API_KEY",',
        `    http_options={"base_url": "${root}"},`,
        ')',
        'resp = client.models.generate_content(',
        '    model="gemini-2.5-pro",',
        `    contents="${SAMPLE_PROMPT}",`,
        ')',
        'print(resp.text)'
      ].join('\n')
    case 'antigravity':
      return [
        'from anthropic import Anthropic',
        '',
        'client = Anthropic(',
        `    base_url="${root}/antigravity",`,
        '    api_key="YOUR_API_KEY",',
        ')',
        'msg = client.messages.create(',
        '    model="claude-sonnet-4-6",',
        '    max_tokens=1024,',
        `    messages=[{"role": "user", "content": "${SAMPLE_PROMPT}"}],`,
        ')',
        'print(msg.content[0].text)'
      ].join('\n')
    case 'claude':
    default:
      return [
        'from anthropic import Anthropic',
        '',
        'client = Anthropic(',
        `    base_url="${root}",`,
        '    api_key="YOUR_API_KEY",',
        ')',
        'msg = client.messages.create(',
        '    model="claude-sonnet-4-6",',
        '    max_tokens=1024,',
        `    messages=[{"role": "user", "content": "${SAMPLE_PROMPT}"}],`,
        ')',
        'print(msg.content[0].text)'
      ].join('\n')
  }
})

const pythonTokenLines = computed<CodeToken[][]>(() =>
  pythonSnippet.value.split('\n').map((line) => {
    const tokens: CodeToken[] = []
    const regex =
      /("(?:[^"\\]|\\.)*")|(\b(?:from|import|print)\b)|(\b(?:OpenAI|Anthropic|Client)\b)|(\b\d+\b)/g
    let lastIndex = 0
    for (const match of line.matchAll(regex)) {
      const idx = match.index ?? 0
      if (idx > lastIndex) {
        tokens.push({ text: line.slice(lastIndex, idx) })
      }
      if (match[1]) {
        const isUrl = match[1].includes('http://') || match[1].includes('https://')
        tokens.push({ text: match[1], cls: isUrl ? 'text-emerald-300' : 'text-amber-200' })
      } else if (match[2]) {
        tokens.push({ text: match[2], cls: 'text-violet-300' })
      } else if (match[3]) {
        tokens.push({ text: match[3], cls: 'text-sky-300' })
      } else if (match[4]) {
        tokens.push({ text: match[4], cls: 'text-sky-200' })
      }
      lastIndex = idx + match[0].length
    }
    if (lastIndex < line.length) {
      tokens.push({ text: line.slice(lastIndex) })
    }
    return tokens.length > 0 ? tokens : [{ text: '' }]
  })
)

const envLines = computed<EnvLine[]>(() => {
  const root = normalizedRoot.value
  switch (activeSample.value.id) {
    case 'gpt':
      return [
        { kind: 'comment', text: '# OpenAI Python / Node SDK & Compatible Clients' },
        { kind: 'export', name: 'OPENAI_BASE_URL', value: `"${root}/v1"` },
        { kind: 'export', name: 'OPENAI_API_KEY', value: '"YOUR_API_KEY"' }
      ]
    case 'gemini':
      return [
        { kind: 'comment', text: '# Gemini CLI / Google GenAI SDK' },
        { kind: 'export', name: 'GOOGLE_GEMINI_BASE_URL', value: `"${root}"` },
        { kind: 'export', name: 'GEMINI_API_KEY', value: '"YOUR_API_KEY"' }
      ]
    case 'antigravity':
      return [
        { kind: 'comment', text: '# Claude Code via Antigravity Relay' },
        { kind: 'export', name: 'ANTHROPIC_BASE_URL', value: `"${root}/antigravity"` },
        { kind: 'export', name: 'ANTHROPIC_AUTH_TOKEN', value: '"YOUR_API_KEY"' },
        { kind: 'export', name: 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC', value: '1' }
      ]
    case 'claude':
    default:
      return [
        { kind: 'comment', text: '# Claude Code / Anthropic SDK' },
        { kind: 'export', name: 'ANTHROPIC_BASE_URL', value: `"${root}"` },
        { kind: 'export', name: 'ANTHROPIC_AUTH_TOKEN', value: '"YOUR_API_KEY"' },
        { kind: 'export', name: 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC', value: '1' }
      ]
  }
})

const envSnippet = computed(() =>
  envLines.value
    .map((line) => (line.kind === 'export' ? `export ${line.name}=${line.value}` : line.text))
    .join('\n')
)

const rawSnippet = computed(() => {
  if (activeFormat.value === 'python') return pythonSnippet.value
  if (activeFormat.value === 'env') return envSnippet.value
  return curlSnippet.value
})

function isCardHighlighted(id: ProviderCardId): boolean {
  return hoveredProvider.value ? hoveredProvider.value === id : activeProvider.value === id
}

function resetCopiedState() {
  copied.value = false
  if (copyTimer) {
    clearTimeout(copyTimer)
    copyTimer = null
  }
}

function selectProvider(id: ProviderCardId) {
  activeProvider.value = id
  activeProtocol.value = id
  resetCopiedState()
}

function handleProtocolChange(value: SpatialSegmentedValue) {
  if (value === 'claude' || value === 'gpt' || value === 'gemini' || value === 'antigravity') {
    activeProtocol.value = value
    activeProvider.value = value
    resetCopiedState()
  }
}

function handleFormatChange(value: SpatialSegmentedValue) {
  if (value === 'curl' || value === 'python' || value === 'env') {
    activeFormat.value = value
    resetCopiedState()
  }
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

<style scoped>
/* Dark Obsidian code-stage tuning for the format segmented switcher (readable in Light, Dark, and Lite modes) */
.sp-code-format-control :deep(.sp-segmented) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  padding: 2px;
}

.sp-code-format-control :deep(.arc-segmented-glider) {
  top: 2px;
  bottom: 2px;
  background: rgb(var(--lg-accent-rgb) / 0.28);
  border-color: rgb(var(--lg-accent-rgb) / 0.48);
  box-shadow: none;
}

.sp-code-format-control :deep(.sp-segmented-btn) {
  padding: 0.24rem 0.6rem;
  font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Consolas, monospace;
  font-size: 11px;
  color: rgb(148 163 184);
}

.sp-code-format-control :deep(.sp-segmented-btn:hover:not(:disabled):not([aria-selected='true'])) {
  color: rgb(226 232 240);
}

.sp-code-format-control :deep(.sp-segmented-btn[aria-selected='true']) {
  color: #ffffff;
}

.sp-code-format-control :deep(.sp-segmented:not([data-positioned='1']) .sp-segmented-btn[aria-selected='true']),
.sp-code-format-control :deep(.sp-segmented--lite .sp-segmented-btn[aria-selected='true']) {
  background: rgb(var(--lg-accent-rgb) / 0.3);
  border-color: rgb(var(--lg-accent-rgb) / 0.45);
  box-shadow: none;
}
</style>
