<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'

import Butterfly from './Butterfly.vue'
import { butterflyConfig } from '../config/butterflies'
import { useButterflies } from '../composables/useButterflies'

const props = withDefaults(
  defineProps<{
    /** Runs the field (fly-in + noise flight) while true; pauses/parks while false. */
    active?: boolean
    /** Controls smooth visibility; pauses flight when hidden (e.g. outside hero scene). */
    visible?: boolean
    /** Ambient mode: appears settled immediately instead of flying in from off-screen. */
    settled?: boolean
  }>(),
  { active: false, visible: true, settled: false },
)

const { items, containerRef, paused, init, flyIn, arm, settle, start, stop, destroy } =
  useButterflies()

defineExpose({ arm, flyIn, settle, start, stop })

function setContainer(el: unknown): void {
  containerRef.value = el instanceof HTMLElement ? el : null
}

onMounted(() => {
  if (props.active && props.visible) {
    if (props.settled) settle()
    else start()
  }
  void init()
})

watch(
  () => props.active,
  (isActive) => {
    if (isActive && props.visible) start()
    else if (!isActive) stop()
  },
)

watch(
  () => props.visible,
  (isVisible) => {
    if (!isVisible) {
      stop()
    } else if (props.active) {
      start()
    }
  },
)

onBeforeUnmount(destroy)
</script>

<template>
  <div
    :ref="setContainer"
    class="butterfly-field"
    :class="{ 'is-active': !paused && visible, 'is-hidden': !visible }"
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
  opacity: 1;
  transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.butterfly-field.is-hidden {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .butterfly-field {
    transition-duration: 0.2s;
  }
}
</style>

<style>
.butterfly-field.is-active .butterfly,
.butterfly-field.is-active .wing {
  will-change: transform;
}
</style>
