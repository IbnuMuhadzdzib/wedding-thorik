<script setup lang="ts">
/**
 * Renders one decorative scene layer (position/size/z from config).
 * The wrapper carries `data-seq` and `data-layer-id` (animated by GSAP);
 * the inner image holds the static mirror/rotation/opacity variation.
 */
import type { DecorItem } from '../config/openSequence'

withDefaults(
  defineProps<{
    item: DecorItem
    selected?: boolean
    /** When false, the layer is purely static (no data-seq/data-layer-id for GSAP selectors). */
    animated?: boolean
  }>(),
  { selected: false, animated: true },
)
</script>

<template>
  <div
    class="decor"
    :class="{ 'is-dev-selected': selected }"
    :data-seq="animated ? item.seqId : undefined"
    :data-layer-id="animated ? item.id : undefined"
    :style="{ ...item.style, zIndex: String(item.zIndex), transformOrigin: item.transformOrigin }"
  >
    <img
      class="decor__img"
      :src="item.src"
      alt=""
      decoding="async"
      :style="{ transform: item.imgTransform, opacity: item.opacity ?? 1 }"
    />
    <slot />
  </div>
</template>

<style scoped>
.decor {
  position: absolute;
  pointer-events: none;
}

.decor__img {
  display: block;
  width: 100%;
  height: auto;
}

.decor.is-dev-selected {
  outline: 2px dashed #e11d48;
  outline-offset: 2px;
}
</style>
