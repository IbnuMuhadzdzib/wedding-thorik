<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'

import Butterfly from './Butterfly.vue'
import { butterflyConfig } from '../config/butterflies'
import { useButterflies } from '../composables/useButterflies'

const props = withDefaults(
  defineProps<{
    /** Runs the field (fly-in + drift) while true; pauses/parks while false. */
    active?: boolean
  }>(),
  { active: false },
)

const { items, containerRef, paused, init, flyIn, arm, start, stop, destroy } = useButterflies()

// External control for the Fase 4 master timeline (arm + flyIn), plus the standalone demo.
defineExpose({ arm, flyIn, start, stop })

function setContainer(el: unknown): void {
  containerRef.value = el instanceof HTMLElement ? el : null
}

onMounted(() => {
  if (props.active) start()
  void init()
})

watch(
  () => props.active,
  (isActive) => {
    if (isActive) start()
    else stop()
  },
)

onBeforeUnmount(destroy)
</script>

<template>
  <div
    :ref="setContainer"
    class="butterfly-field"
    :class="{ 'is-active': !paused }"
    :style="{ zIndex: butterflyConfig.zIndex }"
    aria-hidden="true"
  >
    <Butterfly
      v-for="item in items"
      :key="item.id"
      :src="item.src"
      :size-px="item.size"
      :flap-duration-ms="item.flapDurationMs"
      :paused="paused"
      :style="{ left: `${item.leftPercent}%`, top: `${item.topPercent}%` }"
    />
  </div>
</template>

<style scoped>
.butterfly-field {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
</style>

<style>
/* will-change only while the field is actually animating. */
.butterfly-field.is-active .butterfly,
.butterfly-field.is-active .butterfly__img {
  will-change: transform;
}
</style>
