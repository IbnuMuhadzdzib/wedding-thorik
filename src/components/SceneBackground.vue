<script setup lang="ts">
/**
 * Persistent scene layers (joglo + growing trees/blooms) — z 0/10 per docs/06-asset-spec.md.
 * These stay mounted after the open sequence (only the foliage/cover overlay unmounts).
 */
import DecorLayer from './DecorLayer.vue'
import { openSequence } from '../config/openSequence'

const { joglo, growth } = openSequence.scene
</script>

<template>
  <div class="scene" aria-hidden="true">
    <DecorLayer :item="joglo" />
    <DecorLayer v-for="item in growth" :key="item.id" :item="item" />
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
