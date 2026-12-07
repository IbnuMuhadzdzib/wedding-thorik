<script setup lang="ts">
/**
 * Persistent scene layers (joglo, trees, banana, flowers) — z 0..16 per docs/06-asset-spec.md.
 * These stay mounted after the open sequence (only the cover overlay unmounts).
 */
import DecorLayer from './DecorLayer.vue'
import { openSequence } from '../config/openSequence'
</script>

<template>
  <div class="scene" aria-hidden="true">
    <DecorLayer v-for="item in openSequence.scene" :key="item.id" :item="item" />
  </div>
</template>

<style scoped>
.scene {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}
</style>
