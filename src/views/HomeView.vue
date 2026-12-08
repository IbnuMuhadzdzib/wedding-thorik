<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ButterflyField from '../components/ButterflyField.vue'
import ImgFrame from '../components/ImgFrame.vue'
import Loader from '../components/Loader.vue'
import MusicToggle from '../components/MusicToggle.vue'
import OpenSequence from '../components/OpenSequence.vue'
import SceneBackground from '../components/SceneBackground.vue'
import { useAssetReady } from '../composables/useAssetReady'
import { useAudio } from '../composables/useAudio'
import { useScrollLock } from '../composables/useScrollLock'
import { criticalAssets } from '../config/openSequence'
import { invitation } from '../data/invitation'
import { formatDateID } from '../utils/datetime'
import { getGuestName } from '../utils/guest'

type Phase = 'loading' | 'ready' | 'content'

const isDev = import.meta.env.DEV
const params = new URLSearchParams(window.location.search)
const devStaticParam = isDev && params.get('static') === '1'
const devCleanParam = isDev && params.get('clean') === '1'

const DevLayoutPanel =
  isDev && !devCleanParam
    ? defineAsyncComponent(() => import('../components/DevLayoutPanel.vue'))
    : null

const devForceStatic = ref(devStaticParam)
if (isDev) {
  import('../composables/useDevLayout').then(({ useDevLayout }) => {
    const { forceStaticHero } = useDevLayout()
    if (devStaticParam) forceStaticHero.value = true
    watch(forceStaticHero, (val) => {
      devForceStatic.value = val
      if (val) {
        phase.value = 'content'
        isOpening.value = false
        unlock()
      } else if (ready.value) {
        phase.value = 'ready'
        window.scrollTo(0, 0)
        lock()
      }
    })
  })
}

const phase = ref<Phase>('loading')
const isOpening = ref(false)
const hasOpened = ref(false)
const guestName = getGuestName(window.location.search)

const {
  hasAudio,
  isPlaying: isMusicPlaying,
  start: startMusic,
  toggle: toggleMusic,
} = useAudio(invitation.music.src)

const heroRef = ref<HTMLElement | null>(null)
const butterflyField = ref<InstanceType<typeof ButterflyField> | null>(null)

const weddingDate = formatDateID(invitation.weddingDateISO)

const { ready } = useAssetReady({
  sources: criticalAssets,
  minMs: devStaticParam ? 0 : 600,
  maxMs: 6000,
})
const { lock, unlock } = useScrollLock()

watch(ready, (isReady) => {
  if (!isReady || phase.value !== 'loading') return
  if (devForceStatic.value) {
    phase.value = 'content'
    unlock()
  } else {
    phase.value = 'ready'
  }
})

/**
 * Fase 6 hook: called synchronously inside the cover click handler so audio starts in
 * the user-gesture context.
 */
function onOpen(): void {
  startMusic()
}

function butterfliesFlyIn() {
  return butterflyField.value?.flyIn() ?? null
}

function armButterflies(): void {
  butterflyField.value?.arm()
}

function handleSequenceStart(): void {
  hasOpened.value = true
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

const showOpenSequence = computed(() => phase.value === 'ready' && !devForceStatic.value)

onMounted(() => {
  window.scrollTo(0, 0)
  if (!devStaticParam) lock()
})

onBeforeUnmount(unlock)
</script>

<template>
  <Loader v-if="phase === 'loading'" />

  <div v-else class="invitation" :class="{ 'is-opening': isOpening }">
    <SceneBackground :show-curtain="showOpenSequence" />

    <main class="content" :inert="phase !== 'content' || undefined" data-seq="content">
      <section ref="heroRef" class="content__hero" tabindex="-1">
        <p class="content__eyebrow">The Wedding of</p>
        <h2 class="content__names" :aria-label="`${invitation.groom.nickname} & ${invitation.bride.nickname}`">
          <span class="content__name">{{ invitation.groom.nickname }}</span>
          <span class="content__amp">&amp;</span>
          <span class="content__name">{{ invitation.bride.nickname }}</span>
        </h2>
        <p class="content__hashtag">{{ invitation.hashtag }}</p>
        <p class="content__date">{{ weddingDate }}</p>
        <div class="content__scroll-cue" aria-hidden="true">
          <svg width="10" height="14" viewBox="0 0 10 14" fill="none">
            <path
              d="M5 1v11M1 8.5L5 12.5L9 8.5"
              stroke="currentColor"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </section>

      <section class="content__below-fold">
        <p class="content__note">Placeholder konten — section asli di Fase 7.</p>
        <div class="content__slots" aria-label="placeholder slots">
          <ImgFrame label="Divider" ratio="5 / 1" />
        </div>
        <div class="content__spacer" aria-hidden="true"></div>
      </section>
    </main>

    <ButterflyField ref="butterflyField" />

    <MusicToggle
      v-if="hasAudio && (hasOpened || phase === 'content')"
      :is-playing="isMusicPlaying"
      :elevated="isOpening"
      @toggle="toggleMusic"
    />

    <OpenSequence
      v-if="showOpenSequence"
      :guest-name="guestName"
      :on-open="onOpen"
      :butterflies="butterfliesFlyIn"
      :arm-butterflies="armButterflies"
      @start="handleSequenceStart"
      @reveal="handleReveal"
      @complete="handleComplete"
    />

    <DevLayoutPanel v-if="DevLayoutPanel" />
  </div>
</template>

<style scoped>
.content {
  position: relative;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.content__hero {
  box-sizing: border-box;
  width: 100%;
  min-height: 100vh;
  padding: 10.8vh 18% 36vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  text-align: center;
  color: var(--color-ink);
}

.content__hero:focus {
  outline: none;
}

.content__eyebrow {
  margin: 0 0 1rem;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-ink);
}

.content__names {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.65rem, 12vw, 3.45rem);
  line-height: 1.05;
  color: var(--color-maroon);
}

.content__name {
  display: block;
}

.content__amp {
  display: block;
  font-size: 0.54em;
  line-height: 1.2;
}

.content__hashtag {
  margin: 2.3rem 0 0.75rem;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  letter-spacing: 0.02em;
  color: var(--color-ink);
}

.content__date {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: clamp(1.05rem, 4.4vw, 1.3rem);
  letter-spacing: 0.08em;
  color: var(--color-ink);
}

.content__scroll-cue {
  margin-top: 1.75rem;
  width: 1.45rem;
  height: 2.3rem;
  border-radius: 999px;
  border: 1px solid rgba(33, 37, 41, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-ink);
  opacity: 0.78;
}

.content__below-fold {
  width: 100%;
  min-height: 100vh;
  padding: 3rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  background-color: var(--color-maroon);
  color: var(--color-on-dark);
}

.content__note {
  margin: 0;
  max-width: 24rem;
  font-size: 0.8125rem;
  opacity: 0.8;
  text-align: center;
}

.content__slots {
  width: 100%;
  max-width: 24rem;
  display: grid;
  gap: 1rem;
}

.content__spacer {
  width: 100%;
  min-height: 60vh;
}
</style>

<style>
/* will-change only while the sequence is animating (removed when it completes). */
.is-opening [data-seq='sky-cam'],
.is-opening [data-seq='batik'],
.is-opening [data-seq='scene'],
.is-opening [data-seq='far'],
.is-opening [data-seq='mid'],
.is-opening [data-seq='banana'],
.is-opening [data-seq='flowers'],
.is-opening [data-seq^='curtain-'],
.is-opening [data-seq='cover'],
.is-opening [data-seq='content'] {
  will-change: transform, opacity;
}
</style>
