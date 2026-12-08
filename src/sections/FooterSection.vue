<script setup lang="ts">
import { computed, ref } from 'vue'

import MakerCredit from '../components/MakerCredit.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)

const initials = computed(() => {
  const letters = [invitation.groom.nickname, invitation.bride.nickname]
    .map((n) => n.trim().charAt(0).toUpperCase())
    .filter(Boolean)
  return letters.join(' & ')
})

const musicLabel = computed(() =>
  [invitation.music.title?.trim(), invitation.music.artist?.trim()].filter(Boolean).join(' — '),
)
</script>

<template>
  <footer ref="sectionRef" class="site-footer">
    <div class="site-footer__inner" data-reveal="up">
      <div class="site-footer__monogram" aria-hidden="true">{{ initials }}</div>
      <p class="site-footer__credit">{{ invitation.footerCredit }}</p>
      <p v-if="musicLabel" class="site-footer__music">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm10-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" fill="currentColor" />
          <path d="M9 17.5V6.5l10-2v11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        {{ musicLabel }}
      </p>
    </div>

    <MakerCredit />
  </footer>
</template>

<style scoped>
.site-footer {
  width: 100%;
  padding: 2.5rem 1.25rem 3.25rem;
  background: var(--color-maroon);
  color: var(--color-on-dark);
  text-align: center;
}

.site-footer__inner {
  max-width: 22.5rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.site-footer__monogram {
  width: 3.1rem;
  height: 3.1rem;
  border-radius: 999px;
  border: 1.5px solid rgba(250, 245, 237, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 0.95rem;
  letter-spacing: 0.04em;
  color: var(--color-cream);
}

.site-footer__credit {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.8125rem;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.92);
}

.site-footer__music {
  margin: 0.25rem 0 0;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-body);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.88);
}
</style>
