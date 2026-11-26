<template>
  <div
    class="inline-flex items-center gap-1.5 rounded-full border border-white/65 bg-white/40 px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07]"
    role="group"
    :aria-label="st('switchPalette')"
  >
    <button
      v-for="opt in colorThemeOptions"
      :key="opt.id"
      type="button"
      @click="setColorTheme(opt.id)"
      class="relative flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 focus:outline-none"
      :class="
        colorTheme === opt.id
          ? `scale-110 ring-2 ring-offset-1 ring-offset-white dark:ring-offset-[#0a0918] ${opt.ringClass}`
          : 'opacity-75 hover:opacity-100'
      "
      :title="st(opt.labelKey)"
      :aria-label="st(opt.labelKey)"
      :aria-pressed="colorTheme === opt.id"
    >
      <span class="h-3.5 w-3.5 rounded-full shadow-sm" :class="opt.swatchClass"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useColorTheme } from '../composables/useColorTheme'
import { useSpatialI18n } from '../locales'

const { st } = useSpatialI18n()
const { colorTheme, colorThemeOptions, setColorTheme } = useColorTheme()
</script>
