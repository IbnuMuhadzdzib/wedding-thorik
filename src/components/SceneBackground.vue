<script setup lang="ts">
/**
 * Persistent scene layers wrapped in a unified camera/parallax rig:
 * - Two-layer drifting sky clouds (transform-only) + static fine paper texture + batik
 * - Far foggy trees + Joglo with soft pulsing interior lamp glow (opacity-only)
 * - Botanical frame + opening curtain layers
 */
import { computed, ref, watchEffect } from 'vue'

import DecorLayer from './DecorLayer.vue'
import { openSequence, type DecorItem } from '../config/openSequence'

withDefaults(
  defineProps<{
    /** Renders the opening curtain layers while the cover/sequence is active. */
    showCurtain?: boolean
    /** When false, no data-seq/data-layer-id attributes are emitted (static decorative copy). */
    animated?: boolean
  }>(),
  { showCurtain: false, animated: true },
)

const devItems = ref<DecorItem[] | null>(null)
const devSelectedId = ref<string | null>(null)
const devEditMode = ref(false)

let onSelectLayer: ((id: string) => void) | null = null
let onMoveLayer: ((id: string, dxPct: number, dyPct: number) => void) | null = null

if (import.meta.env.DEV) {
  import('../composables/useDevLayout').then(({ useDevLayout, parsePct }) => {
    const { items, selectedId, editMode } = useDevLayout()
    watchEffect(() => {
      devItems.value = items.value
      devSelectedId.value = selectedId.value
      devEditMode.value = editMode.value
    })
    onSelectLayer = (id) => {
      selectedId.value = id
    }
    onMoveLayer = (id, dxPct, dyPct) => {
      const target = items.value.find((it) => it.id === id)
      if (!target) return
      const curLeft = parsePct(target.style.left, 0)
      target.style.left = `${Number((curLeft + dxPct).toFixed(1))}%`
      if (target.style.top !== undefined) {
        const curTop = parsePct(target.style.top, 0)
        target.style.top = `${Number((curTop + dyPct).toFixed(1))}%`
      } else {
        const curBottom = parsePct(target.style.bottom, 0)
        target.style.bottom = `${Number((curBottom - dyPct).toFixed(1))}%`
      }
    }
  })
}

const sceneItems = computed(() => devItems.value ?? openSequence.scene)

const sceneRef = ref<HTMLElement | null>(null)
let dragState: { id: string; lastX: number; lastY: number } | null = null

function handlePointerDown(e: PointerEvent): void {
  if (!import.meta.env.DEV || !devEditMode.value) return
  const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-layer-id]')
  if (!el) return
  const id = el.dataset.layerId
  if (!id) return
  e.preventDefault()
  onSelectLayer?.(id)
  el.setPointerCapture(e.pointerId)
  dragState = { id, lastX: e.clientX, lastY: e.clientY }
}

function handlePointerMove(e: PointerEvent): void {
  if (!import.meta.env.DEV || !dragState || !sceneRef.value) return
  const rect = sceneRef.value.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const dxPct = ((e.clientX - dragState.lastX) / rect.width) * 100
  const dyPct = ((e.clientY - dragState.lastY) / rect.height) * 100
  dragState.lastX = e.clientX
  dragState.lastY = e.clientY
  onMoveLayer?.(dragState.id, dxPct, dyPct)
}

function handlePointerUp(): void {
  dragState = null
}
</script>

<template>
  <div
    ref="sceneRef"
    class="scene"
    :class="{ 'is-dev-editing': devEditMode }"
    aria-hidden="true"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="handlePointerUp"
    @pointercancel="handlePointerUp"
  >
    <div class="scene__rig">
      <!-- Sky camera layer (shallow parallax depth during zoom-out). -->
      <div class="scene__sky-rig" :data-seq="animated ? 'sky-cam' : undefined">
        <div class="scene__sky"></div>
        <!-- Two slow-drifting cloud layers (transform-only, different speeds). -->
        <div class="scene__cloud scene__cloud--far"></div>
        <div class="scene__cloud scene__cloud--near"></div>
        <!-- Static fine paper weave texture (no animation). -->
        <div class="scene__paper"></div>
        <svg class="scene__batik" :data-seq="animated ? 'batik' : undefined" viewBox="0 0 400 240" preserveAspectRatio="xMidYMin slice">
          <defs>
            <pattern id="kawung-placeholder" width="44" height="44" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#8a765c" stroke-width="1.1" opacity="0.55">
                <ellipse cx="22" cy="11" rx="5.5" ry="10" />
                <ellipse cx="22" cy="33" rx="5.5" ry="10" />
                <ellipse cx="11" cy="22" rx="10" ry="5.5" />
                <ellipse cx="33" cy="22" rx="10" ry="5.5" />
                <circle cx="22" cy="22" r="2.2" fill="#8a765c" />
              </g>
              <g fill="#9d896f" opacity="0.18">
                <ellipse cx="22" cy="11" rx="4.2" ry="8.5" />
                <ellipse cx="22" cy="33" rx="4.2" ry="8.5" />
                <ellipse cx="11" cy="22" rx="8.5" ry="4.2" />
                <ellipse cx="33" cy="22" rx="8.5" ry="4.2" />
              </g>
            </pattern>
          </defs>
          <rect width="400" height="240" fill="url(#kawung-placeholder)" />
        </svg>
      </div>

      <DecorLayer
        v-for="item in sceneItems"
        :key="item.id"
        :item="item"
        :animated="animated"
        :selected="devEditMode && item.id === devSelectedId"
      >
        <!-- Soft pulsing warm interior lamp glow overlaid on the joglo facade (opacity-only). -->
        <span v-if="item.id === 'joglo'" class="joglo-glow" aria-hidden="true"></span>
      </DecorLayer>

      <template v-if="showCurtain">
        <DecorLayer v-for="item in openSequence.curtain" :key="item.id" :item="item" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.scene__rig {
  position: absolute;
  inset: 0;
  transform-origin: 50% 62%;
}

.scene__sky-rig {
  position: absolute;
  inset: 0;
  transform-origin: 50% 62%;
  z-index: 0;
}

.scene.is-dev-editing {
  pointer-events: auto;
}

.scene.is-dev-editing :deep(.decor) {
  pointer-events: auto;
  cursor: move;
}

.scene__sky {
  position: absolute;
  inset: 0;
  background-color: #cfc0aa;
  background-image:
    radial-gradient(62% 38% at 50% 34%, rgba(247, 241, 232, 0.72) 0%, rgba(247, 241, 232, 0) 70%),
    radial-gradient(50% 32% at 22% 26%, rgba(243, 236, 224, 0.55) 0%, rgba(243, 236, 224, 0) 72%),
    radial-gradient(48% 36% at 80% 42%, rgba(245, 238, 226, 0.5) 0%, rgba(245, 238, 226, 0) 75%),
    radial-gradient(55% 30% at 32% 50%, rgba(168, 151, 128, 0.32) 0%, rgba(168, 151, 128, 0) 75%),
    linear-gradient(180deg, #dfd4c3 0%, #cfc0aa 48%, #c2b29c 72%, #b2a18c 100%);
}

/* Two drifting sky cloud layers (transform translate3d only, different speeds). */
.scene__cloud {
  position: absolute;
  top: 0;
  left: -25%;
  width: 150%;
  height: 70%;
  pointer-events: none;
}

.scene__cloud--far {
  background-image:
    radial-gradient(36% 24% at 28% 36%, rgba(250, 244, 235, 0.42) 0%, rgba(250, 244, 235, 0) 72%),
    radial-gradient(42% 28% at 72% 48%, rgba(246, 239, 228, 0.38) 0%, rgba(246, 239, 228, 0) 75%);
  animation: cloud-drift-far 46s linear infinite alternate;
}

.scene__cloud--near {
  background-image:
    radial-gradient(34% 22% at 62% 30%, rgba(252, 248, 240, 0.36) 0%, rgba(252, 248, 240, 0) 70%),
    radial-gradient(38% 24% at 22% 56%, rgba(176, 159, 136, 0.22) 0%, rgba(176, 159, 136, 0) 75%);
  animation: cloud-drift-near 32s linear infinite alternate;
}

@keyframes cloud-drift-far {
  from {
    transform: translate3d(-4%, 0, 0);
  }
  to {
    transform: translate3d(5%, 0, 0);
  }
}

@keyframes cloud-drift-near {
  from {
    transform: translate3d(5%, 0, 0);
  }
  to {
    transform: translate3d(-6%, 0, 0);
  }
}

/* Static fine paper weave texture (pure CSS repeating gradients, zero runtime cost). */
.scene__paper {
  position: absolute;
  inset: 0;
  opacity: 0.22;
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(90, 74, 58, 0.04) 0px,
      rgba(90, 74, 58, 0.04) 1px,
      transparent 1px,
      transparent 4px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(255, 250, 242, 0.05) 0px,
      rgba(255, 250, 242, 0.05) 1px,
      transparent 1px,
      transparent 5px
    );
}

.scene__batik {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 28%;
  opacity: 0.68;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.5) 55%, transparent 100%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.5) 55%, transparent 100%);
}

/* Warm interior lamp glow overlaid on the joglo doorway/veranda, pulsing via opacity only. */
.joglo-glow {
  position: absolute;
  left: 22%;
  top: 52%;
  width: 56%;
  height: 36%;
  pointer-events: none;
  background: radial-gradient(
    ellipse at 50% 60%,
    rgba(255, 214, 130, 0.52) 0%,
    rgba(245, 178, 86, 0.26) 42%,
    rgba(245, 178, 86, 0) 74%
  );
  mix-blend-mode: screen;
  animation: joglo-pulse 3.6s ease-in-out infinite alternate;
}

@keyframes joglo-pulse {
  from {
    opacity: 0.45;
  }
  to {
    opacity: 0.92;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene__cloud--far,
  .scene__cloud--near,
  .joglo-glow {
    animation: none;
  }
}
</style>
