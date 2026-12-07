<script setup lang="ts">
/**
 * Renders one decorative placeholder layer (position/size/z from config).
 * The `data-seq` attribute is the hook the master timeline animates.
 */
import type { DecorItem } from '../config/openSequence'

defineProps<{
  item: DecorItem
}>()
</script>

<template>
  <img
    class="decor"
    :data-seq="item.seqId"
    :src="item.src"
    alt=""
    decoding="async"
    :style="{ ...item.style, zIndex: String(item.zIndex), transformOrigin: item.transformOrigin }"
  />
</template>

<style scoped>
.decor {
  display: block;
  pointer-events: none;
}
</style>
