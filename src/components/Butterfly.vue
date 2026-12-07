<script setup lang="ts">
/**
 * Single butterfly. Default mode = ONE whole image; the wing flap is faked with a
 * scaleX "vibrate" + a small rotation applied to that image. Splitting into left/right
 * wings is only an optional extra and is intentionally not needed here.
 *
 * The component never hardcodes an asset: `src`, `sizePx` and `flapDurationMs` all come
 * from the field config/composable, so any whole-butterfly image can be plugged in.
 */
withDefaults(
  defineProps<{
    src: string
    sizePx: number
    flapDurationMs: number
    /** Pauses the CSS flap (hidden tab / field stopped). */
    paused?: boolean
  }>(),
  { paused: false },
)
</script>

<template>
  <span class="butterfly" :style="{ width: `${sizePx}px` }">
    <img
      class="butterfly__img"
      :src="src"
      alt=""
      width="120"
      height="100"
      decoding="async"
      :style="{
        animationDuration: `${flapDurationMs}ms`,
        animationPlayState: paused ? 'paused' : 'running',
      }"
    />
  </span>
</template>

<style scoped>
.butterfly {
  position: absolute;
  /* left/top are set by the field (viewport %). */
  left: 0;
  top: 0;
  display: block;
  pointer-events: none;
}

.butterfly__img {
  width: 100%;
  height: auto;
  transform-origin: 50% 50%;
  animation-name: butterfly-flap;
  animation-timing-function: linear; /* continuous loop */
  animation-iteration-count: infinite;
  will-change: auto;
}

@keyframes butterfly-flap {
  0% {
    transform: scaleX(1) rotate(0deg);
  }
  50% {
    transform: scaleX(0.38) rotate(-5deg);
  }
  100% {
    transform: scaleX(1) rotate(0deg);
  }
}
</style>
