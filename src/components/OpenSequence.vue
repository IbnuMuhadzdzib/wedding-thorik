<script setup lang="ts">
import { gsap } from 'gsap'
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

import Cover from './Cover.vue'
import { buildOpenTimeline, buildReducedTimeline, startIdleSway } from '../animations/openTimeline'
import { openSequence as config } from '../config/openSequence'

const props = defineProps<{
  guestName: string
  /** Called synchronously inside the click handler (Fase 6 audio, user-gesture context). */
  onOpen?: () => void
  /** Returns the butterflies' fly-in timeline (owned by ButterflyField). */
  butterflies?: () => gsap.core.Timeline | null
  /** Marks the butterfly field active so its drift runs after the fly-in. */
  armButterflies?: () => void
  /** Keeps the skip control inside the desktop rail. */
  contained?: boolean
}>()

const emit = defineEmits<{
  start: []
  reveal: []
  complete: []
}>()

const isDev = import.meta.env.DEV
const DevPanel = isDev ? defineAsyncComponent(() => import('./DevSequencePanel.vue')) : null

const started = ref(false)
const skipped = ref(false)
const skipVisible = ref(false)
const reduced = ref(false)

const master = shallowRef<gsap.core.Timeline | null>(null)
const devTime = ref(0)
const devDuration = ref(0)
const devRate = ref(1)

let onVisibilityChange: (() => void) | null = null
let stopIdleSway: (() => void) | null = null

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function finish(): void {
  master.value?.timeScale(1)
  // Drop inline leftovers so the end state equals the hero's natural state.
  gsap.set(
    '[data-seq="sky-cam"], [data-seq="batik"], [data-seq="scene"], [data-seq="far"], [data-seq="mid"], [data-seq="banana"], [data-seq="flowers"], [data-seq="content"], [data-seq="content"] .content__hero > *',
    { clearProps: 'transform,opacity' },
  )
  // Start subtle +/-1 deg idle breeze sway on selected lightweight layers once settled.
  if (!reduced.value) {
    stopIdleSway?.()
    stopIdleSway = startIdleSway(config.scene)
  }
  // Nothing left to reuse outside DEV (replay keeps it alive there).
  if (!isDev) {
    master.value?.kill()
    master.value = null
  }
  emit('complete')
}

function ensureTimeline(): void {
  if (master.value) return
  if (reduced.value) {
    master.value = buildReducedTimeline({ onReveal: () => emit('reveal'), onComplete: finish })
    return
  }
  master.value = buildOpenTimeline({
    config,
    butterflies: props.butterflies,
    onReveal: () => emit('reveal'),
    onComplete: finish,
  })
  master.value.call(() => {
    skipVisible.value = true
  }, undefined, config.skip.showAtS)

  if (isDev) {
    const tl = master.value
    devDuration.value = tl.duration()
    tl.eventCallback('onUpdate', () => {
      devTime.value = +tl.time().toFixed(2)
    })
    ;(window as unknown as { __master?: unknown }).__master = tl
  }
}

function handleStart(): void {
  if (started.value) return
  started.value = true
  reduced.value = prefersReducedMotion()

  // Synchronous hooks: stay inside the user gesture (Fase 6 audio).
  props.onOpen?.()
  props.armButterflies?.()

  ensureTimeline()
  emit('start')
  master.value?.play(0)
}

function handleSkip(): void {
  if (skipped.value || !master.value) return
  skipped.value = true
  gsap.to(master.value, {
    timeScale: config.skip.timeScaleTo,
    duration: config.skip.timeScaleDurationS,
    ease: 'power2.in',
  })
}

function replay(): void {
  if (!master.value) return
  master.value.timeScale(1)
  devRate.value = 1
  devTime.value = 0
  skipped.value = false
  skipVisible.value = false
  master.value.play(0)
}

function onDevScrub(t: number): void {
  if (!master.value) return
  master.value.pause()
  master.value.time(t)
  devTime.value = t
}

function onDevRate(r: number): void {
  devRate.value = r
  master.value?.timeScale(r)
}

let prebuildTimer: number | null = null

onMounted(() => {
  reduced.value = prefersReducedMotion()
  // Pre-build the paused master timeline behind the opaque cover so clicking
  // "Buka Undangan" starts playback immediately with zero long-task spike.
  prebuildTimer = window.setTimeout(() => {
    prebuildTimer = null
    if (!started.value) ensureTimeline()
  }, 60)
  onVisibilityChange = () => {
    const tl = master.value
    if (!tl) return
    if (document.hidden) {
      tl.pause()
    } else if (started.value && tl.progress() < 1) {
      tl.resume()
    }
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  if (prebuildTimer !== null) window.clearTimeout(prebuildTimer)
  if (onVisibilityChange) document.removeEventListener('visibilitychange', onVisibilityChange)
  stopIdleSway?.()
  stopIdleSway = null
  master.value?.kill()
  master.value = null
  if (isDev) delete (window as unknown as { __master?: unknown }).__master
})
</script>

<template>
  <Cover
    data-seq="cover"
    :guest-name="guestName"
    :disabled="started"
    :class="{ 'is-dismissed': started }"
    @open="handleStart"
  />

  <Transition name="skip-fade">
    <button
      v-if="started && !reduced && skipVisible"
      class="seq-skip"
      :class="{ 'is-contained': contained }"
      type="button"
      aria-label="Lewati animasi pembuka"
      :disabled="skipped"
      @click="handleSkip"
    >
      Lewati
    </button>
  </Transition>

  <DevPanel
    v-if="isDev && devDuration > 0"
    :duration="devDuration"
    :time="devTime"
    :rate="devRate"
    @scrub="onDevScrub"
    @rate-change="onDevRate"
    @replay="replay"
  />
</template>

<style scoped>
.seq-skip {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 50;
  padding: 0.5rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.25);
  color: var(--color-on-dark);
  font-family: var(--font-body);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.seq-skip.is-contained {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
}

.seq-skip:hover {
  background: rgba(0, 0, 0, 0.4);
}

.seq-skip:disabled {
  opacity: 0.5;
  cursor: default;
}

.skip-fade-enter-active {
  transition: opacity 0.4s ease;
}

.skip-fade-enter-from {
  opacity: 0;
}
</style>
