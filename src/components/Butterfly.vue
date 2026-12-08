<script setup lang="ts">
/**
 * Two-wing 3D butterfly (Fase 5c).
 *
 * Left and right wings are separate wrappers pivoting around the body axis via `rotateY`
 * inside a CSS `perspective` container. The right wing mirrors the single left-wing asset
 * (`scaleX(-1)`) on the inner `<img>` so the wrapper `rotateY` never conflicts with mirroring.
 */
defineProps<{
  wingSrc: string
  bodySrc: string
  sizePx: number
}>()
</script>

<template>
  <span class="butterfly" :style="{ width: `${sizePx}px`, height: `${Math.round(sizePx * 0.85)}px` }">
    <span class="butterfly__rig">
      <span class="wing wing--left">
        <img class="wing__img" :src="wingSrc" alt="" decoding="async" />
      </span>
      <span class="wing wing--right">
        <img class="wing__img wing__img--mirror" :src="wingSrc" alt="" decoding="async" />
      </span>
      <img class="butterfly__body" :src="bodySrc" alt="" decoding="async" />
    </span>
  </span>
</template>

<style scoped>
.butterfly {
  position: absolute;
  left: 0;
  top: 0;
  display: block;
  pointer-events: none;
  perspective: 220px;
}

.butterfly__rig {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.wing {
  position: absolute;
  top: 0;
  width: 48%;
  height: 100%;
  transform-style: preserve-3d;
}

.wing--left {
  left: 2%;
  transform-origin: 100% 50%;
}

.wing--right {
  right: 2%;
  transform-origin: 0% 50%;
}

.wing__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.wing__img--mirror {
  transform: scaleX(-1);
}

.butterfly__body {
  position: absolute;
  left: 50%;
  top: 0;
  width: 16%;
  height: 100%;
  transform: translateX(-50%);
  object-fit: contain;
  pointer-events: none;
}
</style>
