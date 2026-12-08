<script setup lang="ts">
/**
 * Persistent scene layers (placeholder sky + batik pattern + joglo, trees, banana, flowers).
 * These stay mounted after the open sequence (only the cover overlay unmounts).
 */
import { computed, ref, watchEffect } from 'vue'

import DecorLayer from './DecorLayer.vue'
import { openSequence, type DecorItem } from '../config/openSequence'

withDefaults(
  defineProps<{
    /** Renders the opening curtain trees/banana layers while the cover/sequence is active. */
    showCurtain?: boolean
  }>(),
  { showCurtain: false },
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
    <!-- Temporary CSS/SVG sky + batik placeholder (see docs/05-assets-license.md). -->
    <div class="scene__sky"></div>
    <svg class="scene__batik" viewBox="0 0 400 240" preserveAspectRatio="xMidYMin slice">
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

    <DecorLayer
      v-for="item in sceneItems"
      :key="item.id"
      :item="item"
      :selected="devEditMode && item.id === devSelectedId"
    />

    <template v-if="showCurtain">
      <DecorLayer v-for="item in openSequence.curtain" :key="item.id" :item="item" />
    </template>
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

.scene.is-dev-editing {
  pointer-events: auto;
}

.scene.is-dev-editing :deep(.decor) {
  pointer-events: auto;
  cursor: move;
}

/* Warm overcast cream sky placeholder (layered soft clouds via CSS gradients). */
.scene__sky {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-color: #cfc0aa;
  background-image:
    radial-gradient(62% 38% at 50% 34%, rgba(247, 241, 232, 0.72) 0%, rgba(247, 241, 232, 0) 70%),
    radial-gradient(50% 32% at 22% 26%, rgba(243, 236, 224, 0.55) 0%, rgba(243, 236, 224, 0) 72%),
    radial-gradient(48% 36% at 80% 42%, rgba(245, 238, 226, 0.5) 0%, rgba(245, 238, 226, 0) 75%),
    radial-gradient(55% 30% at 32% 50%, rgba(168, 151, 128, 0.32) 0%, rgba(168, 151, 128, 0) 75%),
    linear-gradient(180deg, #dfd4c3 0%, #cfc0aa 48%, #c2b29c 72%, #b2a18c 100%);
}

.scene__batik {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 28%;
  z-index: 0;
  opacity: 0.68;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.5) 55%, transparent 100%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.5) 55%, transparent 100%);
}
</style>
