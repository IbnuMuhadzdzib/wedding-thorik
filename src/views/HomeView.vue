<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ButterflyField from '../components/ButterflyField.vue'
import ImgFrame from '../components/ImgFrame.vue'
import Loader from '../components/Loader.vue'
import OpenSequence from '../components/OpenSequence.vue'
import SceneBackground from '../components/SceneBackground.vue'
import { useAssetReady } from '../composables/useAssetReady'
import { useScrollLock } from '../composables/useScrollLock'
import { criticalAssets } from '../config/openSequence'
import { invitation } from '../data/invitation'
import { formatDateID } from '../utils/datetime'
import { getGuestName } from '../utils/guest'

type Phase = 'loading' | 'ready' | 'content'

const phase = ref<Phase>('loading')
const isOpening = ref(false)
const guestName = getGuestName(window.location.search)

const heroRef = ref<HTMLElement | null>(null)
const butterflyField = ref<InstanceType<typeof ButterflyField> | null>(null)

const couple = `${invitation.groom.nickname} & ${invitation.bride.nickname}`
const weddingDate = formatDateID(invitation.weddingDateISO)

const { ready } = useAssetReady({ sources: criticalAssets, minMs: 600, maxMs: 6000 })
const { lock, unlock } = useScrollLock()

watch(ready, (isReady) => {
  if (isReady && phase.value === 'loading') phase.value = 'ready'
})

/**
 * Fase 6 hook: called synchronously inside the cover click handler so audio can start in
 * the user-gesture context. Intentionally a no-op until the music phase.
 */
function onOpen(): void {
  // Fase 6: start audio here.
}

function butterfliesFlyIn() {
  return butterflyField.value?.flyIn() ?? null
}

function armButterflies(): void {
  butterflyField.value?.arm()
}

function handleSequenceStart(): void {
  isOpening.value = true
}

// Fase 4: the scroll lock is released mid-timeline, without a scroll jump.
function handleReveal(): void {
  unlock()
}

async function handleComplete(): Promise<void> {
  phase.value = 'content'
  isOpening.value = false
  await nextTick()
  heroRef.value?.focus({ preventScroll: true })
}

onMounted(() => {
  window.scrollTo(0, 0)
  lock()
})

onBeforeUnmount(unlock)
</script>

<template>
  <Loader v-if="phase === 'loading'" />

  <div v-else class="invitation" :class="{ 'is-opening': isOpening }">
    <SceneBackground />

    <main class="content" :inert="phase !== 'content' || undefined" data-seq="content">
      <section ref="heroRef" class="content__hero" tabindex="-1">
        <p class="content__eyebrow">The Wedding of</p>
        <h2 class="content__names">{{ couple }}</h2>
        <p class="content__date">{{ weddingDate }}</p>
        <p class="content__note">Placeholder konten — section asli di Fase 7.</p>
      </section>

      <section class="content__slots" aria-label="placeholder slots">
        <ImgFrame label="Hero" ratio="3 / 4" />
        <ImgFrame label="Joglo (from user)" ratio="16 / 10" />
        <ImgFrame label="Divider" ratio="5 / 1" />
      </section>

      <div class="content__spacer" aria-hidden="true"></div>
    </main>

    <ButterflyField ref="butterflyField" />

    <OpenSequence
      v-if="phase === 'ready'"
      :guest-name="guestName"
      :on-open="onOpen"
      :butterflies="butterfliesFlyIn"
      :arm-butterflies="armButterflies"
      @start="handleSequenceStart"
      @reveal="handleReveal"
      @complete="handleComplete"
    />
  </div>
</template>

<style scoped>
.content {
  position: relative;
  z-index: 30;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.5rem;
  padding: 3rem 1.25rem;
}

.content__hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  text-align: center;
}

.content__hero:focus {
  outline: none;
}

.content__eyebrow {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.8;
}

.content__names {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.25rem, 12vw, 3.25rem);
  line-height: 1.1;
}

.content__date {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.25rem;
}

.content__note {
  margin: 0;
  max-width: 24rem;
  font-size: 0.8125rem;
  opacity: 0.7;
}

.content__slots {
  width: 100%;
  max-width: 24rem;
  display: grid;
  gap: 1rem;
}

.content__spacer {
  width: 100%;
  min-height: 80vh;
}
</style>

<style>
/* will-change only while the sequence is animating (removed when it completes). */
.is-opening [data-seq='scene'],
.is-opening [data-seq='growth'],
.is-opening [data-seq='foliage-left'],
.is-opening [data-seq='foliage-right'],
.is-opening [data-seq='cover'],
.is-opening [data-seq='content'] {
  will-change: transform, opacity;
}
</style>
