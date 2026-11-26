<template>
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`lg-bm-edge-${uid}`" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgb(var(--color-primary-300))" />
        <stop offset="52%" stop-color="rgb(var(--color-primary-500))" />
        <stop offset="100%" stop-color="rgb(var(--lg-accent-2-rgb))" />
      </linearGradient>
      <linearGradient :id="`lg-bm-core-${uid}`" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgb(var(--color-primary-400))" stop-opacity="0.32" />
        <stop offset="100%" stop-color="rgb(var(--lg-accent-2-rgb))" stop-opacity="0.08" />
      </linearGradient>
    </defs>

    <!-- Isometric Spatial Cube / LiDAR Scan Volume -->
    <polygon
      points="20,4.5 33.5,12.2 33.5,27.8 20,35.5 6.5,27.8 6.5,12.2"
      :fill="`url(#lg-bm-core-${uid})`"
      :stroke="`url(#lg-bm-edge-${uid})`"
      stroke-width="1.4"
      stroke-linejoin="round"
    />

    <!-- Internal Coordinate Axes -->
    <path
      d="M20 4.5V20M20 20L33.5 12.2M20 20L6.5 12.2M20 20V35.5"
      :stroke="`url(#lg-bm-edge-${uid})`"
      stroke-width="1"
      stroke-opacity="0.45"
      stroke-dasharray="2 2.2"
    />

    <!-- Sweeping LiDAR Horizon Plane -->
    <ellipse
      cx="20"
      cy="21.2"
      rx="10.2"
      ry="4.2"
      :stroke="`url(#lg-bm-edge-${uid})`"
      stroke-width="1.2"
      stroke-opacity="0.72"
    />

    <!-- Semantic Point Cloud Nodes (5 ASPRS Cluster Anchors) -->
    <circle cx="20" cy="12.5" r="2.1" fill="rgb(var(--color-primary-300))" />
    <circle cx="13.8" cy="18.2" r="1.8" fill="rgb(var(--lg-accent-2-rgb))" />
    <circle cx="26.2" cy="17.8" r="1.9" fill="rgb(var(--color-primary-400))" />
    <circle cx="16.2" cy="24.2" r="1.65" fill="rgb(var(--lg-accent-3-rgb))" />
    <circle cx="24.4" cy="23.6" r="1.6" fill="rgb(var(--color-primary-200))" />
    <circle cx="20" cy="20" r="2.4" fill="#ffffff" fill-opacity="0.92" />
  </svg>
</template>

<script setup lang="ts">
const uid = Math.random().toString(36).slice(2, 8)
</script>
