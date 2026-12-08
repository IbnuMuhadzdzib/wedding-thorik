<script setup lang="ts">
/**
 * DEV-only static layout editor + reference overlay tool (Fase 5b).
 * Loaded lazily only when `import.meta.env.DEV` is true; excluded from production builds.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import {
  formatImgTransform,
  parseImgTransform,
  parsePct,
  serializeSceneConfig,
  useDevLayout,
} from '../composables/useDevLayout'

const {
  items,
  selectedId,
  editMode,
  forceStaticHero,
  overlayVisible,
  overlayOpacity,
  resetAll,
} = useDevLayout()

const collapsed = ref(true)
const exportedCode = ref('')
const copied = ref(false)
const overlaySrc = '/__dev/reference-final.png'

const selectedItem = computed(
  () => items.value.find((it) => it.id === selectedId.value) ?? null,
)

const isTopPositioned = computed(
  () => selectedItem.value?.style.top !== undefined,
)

const posX = computed(() =>
  selectedItem.value ? parsePct(selectedItem.value.style.left, 0) : 0,
)
const posY = computed(() => {
  if (!selectedItem.value) return 0
  return isTopPositioned.value
    ? parsePct(selectedItem.value.style.top, 0)
    : parsePct(selectedItem.value.style.bottom, 0)
})
const widthPct = computed(() =>
  selectedItem.value ? parsePct(selectedItem.value.style.width, 30) : 30,
)
const transformState = computed(() =>
  parseImgTransform(selectedItem.value?.imgTransform),
)

function nudge(dx: number, dy: number): void {
  const it = selectedItem.value
  if (!it) return
  const nextX = Number((parsePct(it.style.left, 0) + dx).toFixed(1))
  it.style.left = `${nextX}%`
  if (it.style.top !== undefined) {
    const nextY = Number((parsePct(it.style.top, 0) + dy).toFixed(1))
    it.style.top = `${nextY}%`
  } else {
    const nextB = Number((parsePct(it.style.bottom, 0) - dy).toFixed(1))
    it.style.bottom = `${nextB}%`
  }
}

function setX(val: number): void {
  if (selectedItem.value) selectedItem.value.style.left = `${Number(val.toFixed(1))}%`
}

function setY(val: number): void {
  const it = selectedItem.value
  if (!it) return
  const v = `${Number(val.toFixed(1))}%`
  if (it.style.top !== undefined) it.style.top = v
  else it.style.bottom = v
}

function setWidth(val: number): void {
  if (selectedItem.value) {
    selectedItem.value.style.width = `${Math.max(4, Number(val.toFixed(1)))}%`
  }
}

function setRotate(deg: number): void {
  const it = selectedItem.value
  if (!it) return
  it.imgTransform = formatImgTransform(transformState.value.flipX, deg)
}

function toggleFlip(): void {
  const it = selectedItem.value
  if (!it) return
  it.imgTransform = formatImgTransform(
    !transformState.value.flipX,
    transformState.value.rotateDeg,
  )
}

function setZ(z: number): void {
  if (selectedItem.value) selectedItem.value.zIndex = Math.round(z)
}

function setOpacity(op: number): void {
  if (selectedItem.value) selectedItem.value.opacity = Number(op.toFixed(2))
}

function handleExport(): void {
  exportedCode.value = serializeSceneConfig(items.value)
  copied.value = false
}

async function copyExport(): Promise<void> {
  if (!exportedCode.value) return
  try {
    await navigator.clipboard.writeText(exportedCode.value)
    copied.value = true
  } catch {
    copied.value = false
  }
}

function onKeyDown(e: KeyboardEvent): void {
  if (!editMode.value || !selectedItem.value) return
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return

  const step = e.shiftKey ? 5 : 0.5
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    nudge(-step, 0)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    nudge(step, 0)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    nudge(0, -step)
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    nudge(0, step)
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown))
</script>

<template>
  <img
    v-if="overlayVisible"
    class="dev-ref-overlay"
    :src="overlaySrc"
    alt=""
    :style="{ opacity: overlayOpacity }"
  />

  <aside class="dev-layout" :class="{ 'is-collapsed': collapsed }" aria-label="DEV Layout Tool">
    <div class="dev-layout__bar">
      <button class="dev-btn dev-btn--primary" type="button" @click="collapsed = !collapsed">
        {{ collapsed ? 'DEV' : 'Tutup Panel' }}
      </button>
      <template v-if="!collapsed">
        <button
          class="dev-btn"
          :class="{ 'is-on': forceStaticHero }"
          type="button"
          @click="forceStaticHero = !forceStaticHero"
        >
          {{ forceStaticHero ? 'Mode Statis: ON' : 'Lihat Statis' }}
        </button>
        <button
          class="dev-btn"
          :class="{ 'is-on': overlayVisible }"
          type="button"
          @click="overlayVisible = !overlayVisible"
        >
          Ref {{ overlayVisible ? `${Math.round(overlayOpacity * 100)}%` : 'OFF' }}
        </button>
      </template>
    </div>

    <div v-if="!collapsed" class="dev-layout__body">
      <label class="dev-row">
        <span>Overlay Opacity</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          :value="overlayOpacity"
          @input="overlayOpacity = Number(($event.target as HTMLInputElement).value)"
        />
        <span>{{ Math.round(overlayOpacity * 100) }}%</span>
      </label>

      <div class="dev-row">
        <label class="dev-check">
          <input v-model="editMode" type="checkbox" />
          Drag & Panah Keyboard
        </label>
        <button class="dev-btn" type="button" @click="resetAll">Reset</button>
      </div>

      <label class="dev-row">
        <span>Layer</span>
        <select v-model="selectedId" class="dev-select">
          <option v-for="it in items" :key="it.id" :value="it.id">
            {{ it.id }} (z{{ it.zIndex }})
          </option>
        </select>
      </label>

      <template v-if="selectedItem">
        <div class="dev-grid">
          <label class="dev-field">
            <span>Left %</span>
            <input
              type="number"
              step="0.5"
              :value="posX"
              @input="setX(Number(($event.target as HTMLInputElement).value))"
            />
          </label>
          <label class="dev-field">
            <span>{{ isTopPositioned ? 'Top %' : 'Bottom %' }}</span>
            <input
              type="number"
              step="0.5"
              :value="posY"
              @input="setY(Number(($event.target as HTMLInputElement).value))"
            />
          </label>
          <label class="dev-field">
            <span>Width %</span>
            <input
              type="number"
              step="1"
              :value="widthPct"
              @input="setWidth(Number(($event.target as HTMLInputElement).value))"
            />
          </label>
          <label class="dev-field">
            <span>Z-index</span>
            <input
              type="number"
              step="1"
              :value="selectedItem.zIndex"
              @input="setZ(Number(($event.target as HTMLInputElement).value))"
            />
          </label>
        </div>

        <label class="dev-row">
          <span>Rotasi {{ transformState.rotateDeg }}°</span>
          <input
            type="range"
            min="-180"
            max="180"
            step="1"
            :value="transformState.rotateDeg"
            @input="setRotate(Number(($event.target as HTMLInputElement).value))"
          />
        </label>

        <label class="dev-row">
          <span>Opacity {{ (selectedItem.opacity ?? 1).toFixed(2) }}</span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            :value="selectedItem.opacity ?? 1"
            @input="setOpacity(Number(($event.target as HTMLInputElement).value))"
          />
        </label>

        <div class="dev-row">
          <div class="dev-arrows">
            <button class="dev-btn" type="button" @click="nudge(-1, 0)">←</button>
            <button class="dev-btn" type="button" @click="nudge(0, -1)">↑</button>
            <button class="dev-btn" type="button" @click="nudge(0, 1)">↓</button>
            <button class="dev-btn" type="button" @click="nudge(1, 0)">→</button>
          </div>
          <button
            class="dev-btn"
            :class="{ 'is-on': transformState.flipX }"
            type="button"
            @click="toggleFlip"
          >
            Cermin X
          </button>
          <button class="dev-btn" type="button" @click="setZ(selectedItem.zIndex - 1)">Z-</button>
          <button class="dev-btn" type="button" @click="setZ(selectedItem.zIndex + 1)">Z+</button>
        </div>
      </template>

      <div class="dev-row">
        <button class="dev-btn dev-btn--primary" type="button" @click="handleExport">
          Ekspor openSequence.ts
        </button>
        <button v-if="exportedCode" class="dev-btn" type="button" @click="copyExport">
          {{ copied ? 'Tersalin!' : 'Salin' }}
        </button>
      </div>

      <textarea
        v-if="exportedCode"
        class="dev-export"
        readonly
        rows="7"
        :value="exportedCode"
      ></textarea>
    </div>
  </aside>
</template>

<style scoped>
.dev-ref-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  pointer-events: none;
  z-index: 150;
}

.dev-layout {
  position: fixed;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  max-width: min(21rem, 94vw);
  font-family: var(--font-body);
  font-size: 0.72rem;
  color: #fff;
}

.dev-layout.is-collapsed {
  top: auto;
  right: auto;
  bottom: 0.75rem;
  left: 0.75rem;
  opacity: 0.75;
}

.dev-layout.is-collapsed:hover {
  opacity: 1;
}

.dev-layout__bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.3rem;
}

.dev-layout__body {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.6rem;
  border-radius: 0.5rem;
  background: rgba(18, 18, 22, 0.88);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.dev-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}

.dev-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.35rem;
}

.dev-field {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.dev-field input,
.dev-select {
  width: 100%;
  padding: 0.2rem 0.35rem;
  border-radius: 0.25rem;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font: inherit;
}

.dev-select option {
  background: #18181b;
}

.dev-check {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
}

.dev-arrows {
  display: flex;
  gap: 0.2rem;
}

.dev-btn {
  padding: 0.25rem 0.5rem;
  border-radius: 0.35rem;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(18, 18, 22, 0.78);
  color: #fff;
  font: inherit;
  cursor: pointer;
}

.dev-btn--primary {
  background: #a53a4b;
  border-color: #e07385;
}

.dev-btn.is-on {
  background: #0f766e;
  border-color: #5eead4;
}

.dev-export {
  width: 100%;
  padding: 0.35rem;
  border-radius: 0.25rem;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: #09090b;
  color: #e4e4e7;
  font-family: monospace;
  font-size: 0.65rem;
  resize: vertical;
}
</style>
