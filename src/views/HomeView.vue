<script setup lang="ts">
import { invitation } from '../data/invitation'
import { formatDateID } from '../utils/datetime'

const couple = `${invitation.groom.nickname} & ${invitation.bride.nickname}`
const weddingDate = formatDateID(invitation.weddingDateISO)
</script>

<template>
  <main class="home">
    <p class="home__eyebrow">The Wedding of</p>
    <h1 class="home__names">{{ couple }}</h1>
    <p class="home__date">{{ weddingDate }}</p>
    <p class="home__note">Phase 0 placeholder — loader, cover, dan animasi menyusul.</p>
  </main>
</template>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem;
  text-align: center;
}

.home__eyebrow {
  margin: 0;
  font-size: 0.875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.home__names {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 12vw, 4rem);
  font-weight: 500;
  line-height: 1.1;
}

.home__date {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 700;
}

.home__note {
  margin: 1rem 0 0;
  max-width: 24rem;
  font-size: 0.8125rem;
  opacity: 0.7;
}
</style>
