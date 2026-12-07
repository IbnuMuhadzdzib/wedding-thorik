<script setup lang="ts">
import ImgFrame from '../components/ImgFrame.vue'
import { invitation } from '../data/invitation'
import { formatDateID } from '../utils/datetime'

const couple = `${invitation.groom.nickname} & ${invitation.bride.nickname}`
const weddingDate = formatDateID(invitation.weddingDateISO)
</script>

<template>
  <main class="home">
    <section class="home__cover">
      <p class="sp-eyebrow">The Wedding of</p>
      <h1 class="sp-display">{{ couple }}</h1>
      <p class="sp-serif">{{ weddingDate }}</p>
      <p class="sp-accent home__accent">With Love</p>
      <p class="sp-script">Akad Nikah</p>
      <p class="sp-body">
        Phase 1 specimen — font, fallback metrik, dan placeholder rasio.
      </p>
    </section>

    <section class="home__slots" aria-label="placeholder slots">
      <ImgFrame class="home__slot" label="Cover arch" ratio="3 / 4" />
      <ImgFrame class="home__slot" label="Joglo (from user)" ratio="16 / 10" />
      <ImgFrame class="home__slot" label="Divider" ratio="5 / 1" />
      <ImgFrame class="home__slot" label="Butterfly" ratio="8 / 7" rounded />
    </section>
  </main>
</template>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.5rem;
  padding: 3rem 1.25rem;
}

.home__cover {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  text-align: center;
}

.sp-eyebrow {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.sp-display {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.5rem, 12vw, 4rem);
  line-height: 1.1;
}

.sp-accent {
  font-family: var(--font-accent);
  font-size: 2rem;
}

.sp-script {
  font-family: var(--font-script);
  font-size: 2.5rem;
}

.sp-serif {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.25rem;
}

.sp-accent,
.sp-script,
.sp-body {
  margin: 0;
}

.sp-body {
  max-width: 24rem;
  font-family: var(--font-body);
  font-size: 0.8125rem;
  opacity: 0.75;
}

.home__slots {
  width: 100%;
  max-width: 24rem;
  display: grid;
  gap: 1rem;
}
</style>
