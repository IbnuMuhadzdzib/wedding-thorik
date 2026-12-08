<script setup lang="ts">
/**
 * Renders one decorative scene layer (position/size/z from config).
 * The wrapper carries `data-seq` (the master timeline animates it); the inner image holds
 * the static mirror/rotation/opacity variation so it never fights GSAP's transform.
 */
import type { DecorItem } from '../config/openSequence'

defineProps<{
  item: DecorItem
  selected?: boolean
}>()
</script>

<template>
  <div
    class="decor"
    :class="{ 'is-dev-selected': selected }"
    :data-seq="item.seqId"
    :data-layer-id="item.id"
    :style="{ ...item.style, zIndex: String(item.zIndex), transformOrigin: item.transformOrigin }"
  >
    <img
      class="decor__img"
      :src="item.src"
      alt=""
      decoding="async"
      :style="{ transform: item.imgTransform, opacity: item.opacity ?? 1 }"
    />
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
