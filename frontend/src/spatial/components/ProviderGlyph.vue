<template>
  <!-- Anthropic / Claude Starburst -->
  <svg
    v-if="provider === 'claude'"
    viewBox="0 0 24 24"
    fill="currentColor"
    :class="sizeClass"
    class="text-[#d97757]"
    aria-hidden="true"
  >
    <path
      d="M12 2.25c.46 0 .84.35.88.8l.46 5.29 4.02-3.48a.88.88 0 0 1 1.24.08.88.88 0 0 1-.08 1.24l-4.02 3.49 5.28-.46a.88.88 0 1 1 .16 1.75l-5.29.46 3.49 4.02a.88.88 0 1 1-1.33 1.15l-3.48-4.02.46 5.29a.88.88 0 0 1-1.75.15l-.46-5.28-4.02 3.48a.88.88 0 0 1-1.15-1.33l4.02-3.48-5.29.46a.88.88 0 0 1-.15-1.75l5.28-.46-3.48-4.02a.88.88 0 0 1 1.33-1.15l3.48 4.02-.46-5.29a.88.88 0 0 1 .88-.96Z"
    />
  </svg>

  <!-- OpenAI / GPT Blossom -->
  <svg
    v-else-if="provider === 'gpt'"
    viewBox="0 0 24 24"
    fill="currentColor"
    :class="sizeClass"
    class="text-slate-900 dark:text-white"
    aria-hidden="true"
  >
    <path
      d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"
    />
  </svg>

  <!-- Gemini Multi-Spectrum Diamond Star -->
  <svg
    v-else-if="provider === 'gemini'"
    viewBox="0 0 24 24"
    fill="none"
    :class="sizeClass"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`gem-grad-${uid}`" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8" />
        <stop offset="50%" stop-color="#6366f1" />
        <stop offset="100%" stop-color="#c084fc" />
      </linearGradient>
    </defs>
    <path
      d="M12 1.8c.55 4.72 2.48 7.65 10.2 10.2-7.72 2.55-9.65 5.48-10.2 10.2-.55-4.72-2.48-7.65-10.2-10.2C9.52 9.45 11.45 6.52 12 1.8Z"
      :fill="`url(#gem-grad-${uid})`"
    />
  </svg>

  <!-- Antigravity Spectral Prism Arch -->
  <svg
    v-else-if="provider === 'antigravity'"
    viewBox="0 0 24 24"
    fill="none"
    :class="sizeClass"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`ag-grad-${uid}`" x1="3" y1="20" x2="21" y2="4" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8" />
        <stop offset="48%" stop-color="#818cf8" />
        <stop offset="100%" stop-color="#34d399" />
      </linearGradient>
    </defs>
    <path
      d="M4.2 19.6C6.4 13.8 8.9 5.2 12 5.2c3.1 0 5.6 8.6 7.8 14.4"
      :stroke="`url(#ag-grad-${uid})`"
      stroke-width="2.6"
      stroke-linecap="round"
    />
    <path
      d="M8.3 15.2c1.2-.9 2.4-1.35 3.7-1.35s2.5.45 3.7 1.35"
      :stroke="`url(#ag-grad-${uid})`"
      stroke-width="2"
      stroke-linecap="round"
      stroke-opacity="0.72"
    />
    <circle cx="12" cy="9.4" r="1.5" fill="currentColor" class="text-sky-500 dark:text-sky-300" />
  </svg>

  <!-- Grok / xAI Slash -->
  <svg
    v-else-if="provider === 'grok'"
    viewBox="0 0 24 24"
    fill="currentColor"
    :class="sizeClass"
    class="text-slate-700 dark:text-slate-200"
    aria-hidden="true"
  >
    <path
      d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"
    />
  </svg>

  <!-- Generic Prism Fallback -->
  <svg v-else viewBox="0 0 24 24" fill="none" :class="sizeClass" aria-hidden="true">
    <polygon
      points="12,3 21,18 12,21 3,18"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linejoin="round"
    />
  </svg>
</template>

<script lang="ts">
let nextGlyphUid = 0
</script>

<script setup lang="ts">
import { computed } from 'vue'

export type ProviderGlyphId = 'claude' | 'gpt' | 'gemini' | 'antigravity' | 'grok' | 'generic'

const props = withDefaults(
  defineProps<{
    provider: ProviderGlyphId
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    size: 'md'
  }
)

const uid = `pg-${++nextGlyphUid}`

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'h-4 w-4 shrink-0'
    case 'lg':
      return 'h-7 w-7 shrink-0'
    default:
      return 'h-5 w-5 shrink-0'
  }
})
</script>
