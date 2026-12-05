<template>
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`prism-shell-${uid}`" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgb(var(--color-primary-300))" />
        <stop offset="52%" stop-color="rgb(var(--color-primary-500))" />
        <stop offset="100%" stop-color="rgb(var(--lg-accent-2-rgb))" />
      </linearGradient>
      <linearGradient :id="`prism-face-l-${uid}`" x1="7" y1="9" x2="20" y2="33" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7" />
        <stop offset="100%" stop-color="rgb(var(--color-primary-400))" stop-opacity="0.16" />
      </linearGradient>
      <linearGradient :id="`prism-face-r-${uid}`" x1="20" y1="6" x2="33" y2="31" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgb(var(--color-primary-400))" stop-opacity="0.4" />
        <stop offset="100%" stop-color="rgb(var(--lg-accent-3-rgb))" stop-opacity="0.22" />
      </linearGradient>
      <linearGradient :id="`prism-beam-${uid}`" x1="6" y1="20" x2="35" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
        <stop offset="55%" stop-color="rgb(var(--color-primary-300))" stop-opacity="0.95" />
        <stop offset="100%" stop-color="rgb(var(--lg-accent-3-rgb))" stop-opacity="0.95" />
      </linearGradient>
    </defs>

    <!-- Faceted Optical Crystal Prism Silhouette -->
    <polygon
      points="20,4.5 34,29.5 20,35.5 6,29.5"
      :fill="`url(#prism-face-r-${uid})`"
      :stroke="`url(#prism-shell-${uid})`"
      stroke-width="1.5"
      stroke-linejoin="round"
    />

    <!-- Left Illuminated Refractive Facet -->
    <polygon
      points="20,4.5 20,35.5 6,29.5"
      :fill="`url(#prism-face-l-${uid})`"
    />

    <!-- Internal Optical Refraction Ridge -->
    <path
      d="M20 4.5V35.5M6 29.5L20 21.5L34 29.5"
      :stroke="`url(#prism-shell-${uid})`"
      stroke-width="1.1"
      stroke-opacity="0.6"
      stroke-linejoin="round"
    />

    <!-- Dispersed Spectral Light Rays (One Key -> Multi-Model) -->
    <path
      d="M11 19.5L20 21.5L30.5 16.5M20 21.5L31.5 22.5M20 21.5L28.5 27.5"
      :stroke="`url(#prism-beam-${uid})`"
      stroke-width="1.35"
      stroke-linecap="round"
    />

    <!-- Luminous Focal Crystal Core -->
    <circle cx="20" cy="21.5" r="2.7" fill="#ffffff" fill-opacity="0.96" />
    <circle cx="20" cy="21.5" r="4.6" fill="rgb(var(--color-primary-300))" fill-opacity="0.28" />
  </svg>
</template>

<script lang="ts">
let nextBrandUid = 0
</script>

<script setup lang="ts">
const uid = `pb-${++nextBrandUid}`
</script>
