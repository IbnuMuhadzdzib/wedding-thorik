<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, provide, ref, watch, type Component } from 'vue'

import ButterflyField from '../components/ButterflyField.vue'
import Loader from '../components/Loader.vue'
import MusicToggle from '../components/MusicToggle.vue'
import OpenSequence from '../components/OpenSequence.vue'
import SceneBackground from '../components/SceneBackground.vue'
import { useAssetReady } from '../composables/useAssetReady'
import { useAudio } from '../composables/useAudio'
import { REVEAL_READY_KEY, REVEAL_ROOT_KEY } from '../composables/useReveal'
import { useScrollLock } from '../composables/useScrollLock'
import { criticalAssets } from '../config/openSequence'
import { invitation, invitationLabel, type SectionId } from '../data/invitation'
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
import { formatDayMonthYearID } from '../utils/datetime'
import { EVENT_FILTER_KEY, getGuestName, parseEventFilter } from '../utils/guest'

type Phase = 'loading' | 'ready' | 'content'

const DESKTOP_QUERY = '(min-width: 900px)'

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

const desktopQuery = window.matchMedia(DESKTOP_QUERY)
const isDesktop = ref(desktopQuery.matches)
const docHidden = ref(document.hidden)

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
        railScrollRef.value?.scrollTo(0, 0)
        lock()
      }
    })
  })
}

const phase = ref<Phase>('loading')
const isOpening = ref(false)
const hasOpened = ref(false)
const guestName = getGuestName(window.location.search)
const eventFilter = parseEventFilter(window.location.search, invitation.defaultEvent)
const label = invitationLabel(eventFilter)
const coupleNames = `${invitation.groom.nickname} & ${invitation.bride.nickname}`
const weddingDate = formatDayMonthYearID(invitation.weddingDateISO)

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
const railScrollRef = ref<HTMLElement | null>(null)
const sectionRefs = ref<Record<string, { focus?: () => void } | null>>({})
const butterflyField = ref<InstanceType<typeof ButterflyField> | null>(null)
const heroVisible = ref(true)
let heroObserver: IntersectionObserver | null = null

const revealRoot = computed(() => (isDesktop.value ? railScrollRef.value : null))
provide(REVEAL_ROOT_KEY, revealRoot)

function setupHeroObserver(): void {
  heroObserver?.disconnect()
  const heroEl = mainRef.value?.querySelector('.content__hero')
  if (!heroEl || typeof IntersectionObserver === 'undefined') return

  heroObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      if (entry) heroVisible.value = entry.isIntersecting
    },
    { threshold: 0.15, root: revealRoot.value },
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
const { lock, unlock } = useScrollLock(() => (isDesktop.value ? railScrollRef.value : null))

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
  if (isDesktop.value) {
    railScrollRef.value?.focus({ preventScroll: true })
    return
  }
  const heroComp = sectionRefs.value.hero
  if (heroComp?.focus) {
    heroComp.focus()
  } else {
    mainRef.value?.focus({ preventScroll: true })
  }
}

const showOpenSequence = computed(() => phase.value === 'ready' && !devForceStatic.value)

/** Mouse wheel over the static panel scrolls the invitation rail. */
function onPanelWheel(e: WheelEvent): void {
  if (!isDesktop.value) return
  const scroller = railScrollRef.value
  if (!scroller) return
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? scroller.clientHeight : 1
  const before = scroller.scrollTop
  scroller.scrollTop += e.deltaY * unit
  if (scroller.scrollTop !== before) e.preventDefault()
}

function onBreakpointChange(): void {
  isDesktop.value = desktopQuery.matches
}

function onVisibilityChange(): void {
  docHidden.value = document.hidden
}

onMounted(() => {
  desktopQuery.addEventListener('change', onBreakpointChange)
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.scrollTo(0, 0)
  if (!devStaticParam) lock()
})

onBeforeUnmount(() => {
  desktopQuery.removeEventListener('change', onBreakpointChange)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  heroObserver?.disconnect()
  unlock()
})
</script>

<template>
  <div class="invitation" :class="{ 'is-opening': isOpening, 'is-desktop': isDesktop }">
    <aside
      v-if="isDesktop"
      class="decor-panel"
      :class="{ 'is-paused': docHidden, 'is-revealed': hasOpened || phase === 'content' }"
      aria-hidden="true"
      @wheel="onPanelWheel"
    >
      <div class="decor-panel__scene">
        <SceneBackground :animated="false" />
      </div>
      <div class="decor-panel__dim"></div>
      <div class="decor-panel__veil"></div>

      <div class="decor-panel__caption">
        <p class="decor-panel__eyebrow">{{ label }}</p>
        <p class="decor-panel__names">{{ coupleNames }}</p>
        <span class="decor-panel__rule"></span>
        <p class="decor-panel__date">{{ weddingDate }}</p>
      </div>

      <ButterflyField class="decor-panel__butterflies" :active="true" :visible="true" settled />
    </aside>

    <div class="invitation__rail" data-rail>
      <div class="rail__scene" aria-hidden="true">
        <SceneBackground :show-curtain="showOpenSequence" />
      </div>

      <Loader v-if="phase === 'loading'" contained />

      <div
        v-show="phase !== 'loading'"
        ref="railScrollRef"
        class="rail__scroll"
        :tabindex="isDesktop ? -1 : undefined"
        :aria-label="isDesktop ? 'Isi undangan' : undefined"
      >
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
      </div>

      <ButterflyField
        ref="butterflyField"
        class="rail__butterflies"
        :active="hasOpened || phase === 'content'"
        :visible="heroVisible"
      />

      <MusicToggle
        v-if="hasAudio && (hasOpened || phase === 'content')"
        :is-playing="isMusicPlaying"
        :elevated="isOpening"
        :contained="isDesktop"
        @toggle="toggleMusic"
      />

      <OpenSequence
        v-if="showOpenSequence"
        :guest-name="guestName"
        :on-open="onOpen"
        :butterflies="butterfliesFlyIn"
        :arm-butterflies="armButterflies"
        :contained="isDesktop"
        @start="handleSequenceStart"
        @reveal="handleReveal"
        @complete="handleComplete"
      />

      <DevLayoutPanel v-if="DevLayoutPanel" />
    </div>
  </div>
</template>

<style scoped>
.invitation {
  position: relative;
  min-height: 100dvh;
  background-color: #cfc0aa;
}

.invitation__rail {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.rail__scene {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.rail__scroll {
  position: relative;
  z-index: 10;
}

.rail__scroll:focus {
  outline: none;
}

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

.rail__butterflies {
  position: fixed;
  inset: 0;
}

/* 600-899px: keep the single mobile column, capped and centred over the full scene. */
@media (min-width: 600px) and (max-width: 899px) {
  .content {
    width: 100%;
    max-width: 30rem;
    margin-inline: auto;
  }
}

/* Desktop split: static decorative panel (left) + invitation rail (right). */
@media (min-width: 900px) {
  .invitation {
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(360px, 30vw, 440px);
    height: 100dvh;
    overflow: hidden;
  }

  .decor-panel {
    position: relative;
    overflow: hidden;
    grid-column: 1;
    height: 100dvh;
    background-color: #cfc0aa;
  }

  .decor-panel__scene {
    position: absolute;
    inset: 0;
    z-index: 0;
  }

  .decor-panel__scene :deep(.scene__cloud),
  .decor-panel__scene :deep(.joglo-glow) {
    animation-play-state: running;
  }

  .decor-panel.is-paused .decor-panel__scene :deep(.scene__cloud),
  .decor-panel.is-paused .decor-panel__scene :deep(.joglo-glow) {
    animation-play-state: paused;
  }

  .decor-panel__dim,
  .decor-panel__veil {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* Extra dark layer that lifts slowly once the invitation is opened. */
  .decor-panel__dim {
    z-index: 1;
    background: rgba(20, 10, 12, 0.36);
    opacity: 1;
    transition: opacity 1.8s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .decor-panel.is-revealed .decor-panel__dim {
    opacity: 0;
  }

  /* Permanent, soft bottom shade so the caption always reads. */
  .decor-panel__veil {
    z-index: 2;
    background:
      linear-gradient(to top, rgba(16, 8, 10, 0.72) 0%, rgba(16, 8, 10, 0.24) 22%, transparent 48%),
      linear-gradient(to right, rgba(16, 8, 10, 0.18), transparent 30%);
  }

  .decor-panel__caption {
    position: absolute;
    left: clamp(2rem, 4vw, 4.5rem);
    bottom: clamp(2.25rem, 6vh, 4.5rem);
    z-index: 45;
    max-width: min(26rem, 52%);
    color: var(--color-on-dark);
  }

  .decor-panel__eyebrow {
    margin: 0 0 0.4rem;
    font-family: var(--font-body);
    font-size: 0.82rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.9);
  }

  .decor-panel__names {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(2rem, 3.4vw, 3rem);
    font-weight: 500;
    line-height: 1.08;
    color: var(--color-on-dark);
  }

  .decor-panel__rule {
    display: block;
    width: clamp(9rem, 14vw, 14rem);
    height: 1px;
    margin: 1.1rem 0 0.9rem;
    background: rgba(255, 255, 255, 0.55);
  }

  .decor-panel__date {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.94);
  }

  .decor-panel__butterflies {
    position: absolute;
    inset: 0;
  }

  .invitation__rail {
    grid-column: 2;
    height: 100dvh;
    min-width: 0;
    container-type: size;
    box-shadow: -14px 0 40px rgba(20, 8, 12, 0.24);
  }

  .rail__scene {
    position: absolute;
    inset: 0;
  }

  .rail__scroll {
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.45) transparent;
  }

  .rail__butterflies {
    position: absolute;
    inset: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .decor-panel__dim {
    transition-duration: 0.2s;
  }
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
