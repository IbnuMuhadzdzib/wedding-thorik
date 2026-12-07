<script setup lang="ts">
/**
 * Neutral arch placeholder with the couple's monogram (composition option A).
 * Drawn with plain SVG; the real botanical asset arrives in the sourcing phase.
 */
defineProps<{
  initials: string
}>()
</script>

<template>
  <div class="arch">
    <svg class="arch__svg" viewBox="0 0 200 260" role="presentation" aria-hidden="true">
      <path class="arch__shell" d="M8 252 V112 A92 92 0 0 1 192 112 V252 Z" />
      <path class="arch__inner" d="M22 238 V114 A78 78 0 0 1 178 114 V238 Z" />
    </svg>
    <span class="arch__monogram">{{ initials }}</span>
  </div>
</template>

<style scoped>
.arch {
  position: relative;
  width: min(15rem, 62vw);
}

.arch__svg {
  display: block;
  width: 100%;
  height: auto;
}

.arch__shell {
  fill: rgba(255, 255, 255, 0.04);
  stroke: var(--color-blush);
  stroke-width: 1.5;
}

.arch__inner {
  fill: var(--gradient-card);
  opacity: 0.32;
}

.arch__monogram {
  position: absolute;
  left: 50%;
  top: 56%;
  transform: translate(-50%, -50%);
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2rem, 12vw, 3rem);
  color: var(--color-on-dark);
  letter-spacing: 0.02em;
  white-space: nowrap;
}
</style>
