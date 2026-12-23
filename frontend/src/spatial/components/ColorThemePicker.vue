<template>
  <div
    class="sp-theme-picker inline-flex items-center gap-1 rounded-full border border-white/65 bg-white/40 px-1.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07]"
    role="group"
    :aria-label="st('switchPalette')"
  >
    <button
      v-for="opt in colorThemeOptions"
      :key="opt.id"
      type="button"
      @click="setColorTheme(opt.id)"
      class="sp-focus-ring relative flex items-center justify-center rounded-full px-1.5 py-1 transition-all duration-150"
      :class="
        colorTheme === opt.id
          ? `bg-white/85 ring-1 shadow-sm dark:bg-white/15 ${opt.ringClass}`
          : 'opacity-75 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10'
      "
      :title="st(opt.labelKey)"
      :aria-label="st(opt.labelKey)"
      :aria-pressed="colorTheme === opt.id"
    >
      <span class="inline-flex items-center gap-[2px]" aria-hidden="true">
        <span
          v-for="(hex, idx) in opt.swatches"
          :key="idx"
          class="h-3 w-1.5 rounded-full"
          :style="{ backgroundColor: hex }"
        ></span>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useColorTheme } from '../composables/useColorTheme'
import { useSpatialI18n } from '../locales'

const { st } = useSpatialI18n()
const { colorTheme, colorThemeOptions, setColorTheme } = useColorTheme()
</script>

<style scoped>
:global(html[data-ui-effects='lite']) .sp-theme-picker,
:global(html.ui-lite-mode) .sp-theme-picker {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background: var(--lite-surface-sunken);
  border-color: var(--lite-border-strong);
  box-shadow: none;
}
</style>
