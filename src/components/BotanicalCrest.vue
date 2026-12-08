<script setup lang="ts">
import bloomLily from '../assets/scene/flower-4.webp'
import bloomCream from '../assets/scene/flower-7.webp'
import bloomDahlia from '../assets/scene/flower-8.webp'

withDefaults(
  defineProps<{
    variant?: 'bouquet' | 'crest'
  }>(),
  { variant: 'bouquet' },
)
</script>

<template>
  <div class="botanical-crest" :class="`botanical-crest--${variant}`" aria-hidden="true">
    <img
      class="botanical-crest__side botanical-crest__side--left"
      :src="variant === 'crest' ? bloomLily : bloomCream"
      alt=""
      :width="variant === 'crest' ? 350 : 700"
      :height="variant === 'crest' ? 350 : 700"
      loading="lazy"
      decoding="async"
    />
    <img
      class="botanical-crest__center"
      :src="variant === 'crest' ? bloomCream : bloomDahlia"
      alt=""
      width="700"
      height="700"
      loading="lazy"
      decoding="async"
    />
    <img
      class="botanical-crest__side botanical-crest__side--right"
      :src="variant === 'crest' ? bloomLily : bloomCream"
      alt=""
      :width="variant === 'crest' ? 350 : 700"
      :height="variant === 'crest' ? 350 : 700"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>

<style scoped>
.botanical-crest {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 11rem;
  height: 5.25rem;
  margin: 0 auto;
  pointer-events: none;
}

.botanical-crest__center {
  position: relative;
  z-index: 2;
  width: 4.85rem;
  height: auto;
  object-fit: contain;
}

.botanical-crest--crest .botanical-crest__center {
  width: 4.6rem;
}

.botanical-crest__side {
  position: absolute;
  z-index: 1;
  width: 3.6rem;
  height: auto;
  opacity: 0.94;
}

.botanical-crest__side--left {
  left: 0.75rem;
  transform: rotate(-32deg);
}

.botanical-crest__side--right {
  right: 0.75rem;
  transform: scaleX(-1) rotate(-32deg);
}
</style>
