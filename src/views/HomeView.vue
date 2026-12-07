<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ButterflyField from '../components/ButterflyField.vue'
import Cover from '../components/Cover.vue'
import ImgFrame from '../components/ImgFrame.vue'
import Loader from '../components/Loader.vue'
import { useAssetReady } from '../composables/useAssetReady'
import { useScrollLock } from '../composables/useScrollLock'
import { invitation } from '../data/invitation'
import { formatDateID } from '../utils/datetime'
import { getGuestName } from '../utils/guest'

type Phase = 'loading' | 'cover' | 'content'

const phase = ref<Phase>('loading')
const guestName = getGuestName(window.location.search)

const couple = computed(
  () => `${invitation.groom.nickname} & ${invitation.bride.nickname}`,
)
const weddingDate = formatDateID(invitation.weddingDateISO)

const { ready } = useAssetReady({ sources: [], minMs: 600, maxMs: 6000 })
const { lock, unlock } = useScrollLock()

watch(ready, (isReady) => {
  if (isReady && phase.value === 'loading') phase.value = 'cover'
})

function openInvitation(): void {
  // Placeholder bridge: a simple crossfade to content.
  // The real GSAP open sequence replaces this in its own phase.
  phase.value = 'content'
  unlock()
}

onMounted(() => {
  window.scrollTo(0, 0)
  lock()
})

onBeforeUnmount(unlock)
</script>

<template>
  <div class="invitation">
    <Transition name="crossfade">
      <Loader v-if="phase === 'loading'" />
    </Transition>

    <Transition name="crossfade">
      <Cover
        v-if="phase === 'cover'"
        :guest-name="guestName"
        @open="openInvitation"
      />
    </Transition>

    <main class="content" :inert="phase !== 'content' || undefined">
      <section class="content__hero">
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

    <!-- Phase 3 demo: butterflies above the placeholder content (z 40). -->
    <ButterflyField :active="phase === 'content'" />
  </div>
</template>

<style scoped>
.content {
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
/* Crossfade between loader -> cover -> content. Opacity only, no white gap. */
.crossfade-enter-active {
  transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.crossfade-leave-active {
  transition: opacity 0.35s ease;
}

.crossfade-enter-from,
.crossfade-leave-to {
  opacity: 0;
}
</style>
