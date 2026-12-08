<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'

import Butterfly from './Butterfly.vue'
import { butterflyConfig } from '../config/butterflies'
import { useButterflies } from '../composables/useButterflies'

const props = withDefaults(
  defineProps<{
    /** Runs the field (fly-in + noise flight) while true; pauses/parks while false. */
    active?: boolean
  }>(),
  { active: false },
)

const { items, containerRef, paused, init, flyIn, arm, start, stop, destroy } = useButterflies()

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
      :wing-src="item.wingSrc"
      :body-src="item.bodySrc"
      :size-px="item.size"
      :style="{ left: `${item.homeXPercent}%`, top: `${item.homeYPercent}%` }"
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
.butterfly-field.is-active .butterfly,
.butterfly-field.is-active .wing {
  will-change: transform;
}
</style>
