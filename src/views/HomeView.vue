<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, provide, ref, watch, type Component } from 'vue'

import ButterflyField from '../components/ButterflyField.vue'
import Loader from '../components/Loader.vue'
import MusicToggle from '../components/MusicToggle.vue'
import OpenSequence from '../components/OpenSequence.vue'
import SceneBackground from '../components/SceneBackground.vue'
import { useAssetReady } from '../composables/useAssetReady'
import { useAudio } from '../composables/useAudio'
import { REVEAL_READY_KEY } from '../composables/useReveal'
import { useScrollLock } from '../composables/useScrollLock'
import { criticalAssets } from '../config/openSequence'
import { invitation, type SectionId } from '../data/invitation'
import AkadSection from '../sections/AkadSection.vue'
import ClosingSection from '../sections/ClosingSection.vue'
import CoupleSection from '../sections/CoupleSection.vue'
import DoaSection from '../sections/DoaSection.vue'
import FooterSection from '../sections/FooterSection.vue'
import GiftSection from '../sections/GiftSection.vue'
import HeroSection from '../sections/HeroSection.vue'
import ParkingSection from '../sections/ParkingSection.vue'
import ReceptionsSection from '../sections/ReceptionsSection.vue'
import RsvpSection from '../sections/RsvpSection.vue'
import SaveTheDateSection from '../sections/SaveTheDateSection.vue'
import TagUsSection from '../sections/TagUsSection.vue'
import VerseSection from '../sections/VerseSection.vue'
import { EVENT_FILTER_KEY, getGuestName, parseEventFilter } from '../utils/guest'

type Phase = 'loading' | 'ready' | 'content'

const sectionComponents: Record<SectionId, Component> = {
  hero: HeroSection,
  verse: VerseSection,
  couple: CoupleSection,
  'save-the-date': SaveTheDateSection,
  akad: AkadSection,
  receptions: ReceptionsSection,
  'tag-us': TagUsSection,
  gift: GiftSection,
  doa: DoaSection,
  parking: ParkingSection,
  rsvp: RsvpSection,
  closing: ClosingSection,
  footer: FooterSection,
}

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
const eventFilter = parseEventFilter(window.location.search)

const revealReady = computed(() => phase.value === 'content')
provide(REVEAL_READY_KEY, revealReady)
provide(EVENT_FILTER_KEY, eventFilter)

const enabledSections = computed(() =>
  invitation.sections
    .filter((section) => {
      if (!section.enabled) return false
      if (eventFilter === 'akad' && section.id === 'receptions') return false
      if (eventFilter === 'resepsi' && section.id === 'akad') return false
      return true
    })
    .map((section) => section.id),
)

const {
  hasAudio,
  isPlaying: isMusicPlaying,
  prepareBuffering,
  start: startMusic,
  toggle: toggleMusic,
} = useAudio(invitation.music)

const mainRef = ref<HTMLElement | null>(null)
const sectionRefs = ref<Record<string, { focus?: () => void } | null>>({})
const butterflyField = ref<InstanceType<typeof ButterflyField> | null>(null)
const heroVisible = ref(true)
let heroObserver: IntersectionObserver | null = null

function setupHeroObserver(): void {
  heroObserver?.disconnect()
  const heroEl = mainRef.value?.querySelector('.content__hero')
  if (!heroEl || typeof IntersectionObserver === 'undefined') return

  heroObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      if (entry) heroVisible.value = entry.isIntersecting
    },
    { threshold: 0.15 },
  )
  heroObserver.observe(heroEl)
}

watch(phase, async (nextPhase) => {
  if (nextPhase === 'content') {
    await nextTick()
    setupHeroObserver()
  } else {
    heroObserver?.disconnect()
    heroVisible.value = true
  }
})

function setSectionRef(id: SectionId, el: unknown): void {
  sectionRefs.value[id] = (el as { focus?: () => void } | null) ?? null
}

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
  prepareBuffering()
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
  const heroComp = sectionRefs.value.hero
  if (heroComp?.focus) {
    heroComp.focus()
  } else {
    mainRef.value?.focus({ preventScroll: true })
  }
}

const showOpenSequence = computed(() => phase.value === 'ready' && !devForceStatic.value)

onMounted(() => {
  window.scrollTo(0, 0)
  if (!devStaticParam) lock()
})

onBeforeUnmount(() => {
  heroObserver?.disconnect()
  unlock()
})
</script>

<template>
  <Loader v-if="phase === 'loading'" />

  <div v-else class="invitation" :class="{ 'is-opening': isOpening }">
    <SceneBackground :show-curtain="showOpenSequence" />

    <main
      ref="mainRef"
      class="content"
      tabindex="-1"
      :inert="phase !== 'content' || undefined"
      data-seq="content"
    >
      <component
        :is="sectionComponents[id]"
        v-for="id in enabledSections"
        :key="id"
        :ref="(el: unknown) => setSectionRef(id, el)"
      />
    </main>

    <ButterflyField
      ref="butterflyField"
      :active="hasOpened || phase === 'content'"
      :visible="heroVisible"
    />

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

.content:focus {
  outline: none;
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
