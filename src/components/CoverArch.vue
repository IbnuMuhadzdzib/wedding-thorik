<script setup lang="ts">
/**
 * Botanical arch monogram frame for the cream cover card (no people/couple illustration).
 */
defineProps<{
  initials: string
}>()
</script>

<template>
  <div class="arch">
    <svg class="arch__svg" viewBox="0 0 200 245" role="presentation" aria-hidden="true">
      <defs>
        <linearGradient id="arch-card-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b2d3c" />
          <stop offset="100%" stop-color="#641f2b" />
        </linearGradient>
      </defs>
      <path
        class="arch__outer"
        d="M8 237 V104 A92 92 0 0 1 192 104 V237 Z"
        fill="none"
        stroke="#9c7d4d"
        stroke-width="1.5"
      />
      <path
        class="arch__inner"
        d="M16 229 V106 A84 84 0 0 1 184 106 V229 Z"
        fill="url(#arch-card-fill)"
      />
      <!-- Minimal botanical leaf flourishes at the base -->
      <path
        d="M52 214 Q74 198 100 212 Q126 198 148 214"
        fill="none"
        stroke="#e7c6be"
        stroke-width="1.2"
        opacity="0.7"
      />
      <circle cx="100" cy="212" r="2.2" fill="#f3e3d3" opacity="0.85" />
    </svg>
    <span class="arch__monogram">{{ initials }}</span>
  </div>
</template>

<style scoped>
.arch {
  position: relative;
  width: min(11.5rem, 48cqw);
}

.arch__svg {
  display: block;
  width: 100%;
  height: auto;
}

.arch__monogram {
  position: absolute;
  left: 50%;
  top: 52%;
  transform: translate(-50%, -50%);
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2rem, 10cqw, 2.75rem);
  color: #f3e3d3;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
</style>
