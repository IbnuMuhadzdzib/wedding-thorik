<script setup lang="ts">
import { computed, inject, ref } from 'vue'

import BotanicalCrest from '../components/BotanicalCrest.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'
import { EVENT_FILTER_KEY } from '../utils/guest'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
const eventFilter = inject(EVENT_FILTER_KEY, 'both')

// Akad guests get the client's akad closing paragraph; other kinds keep the existing copy.
const closingText = computed(() =>
  eventFilter === 'akad' ? invitation.copy.akadClosing : invitation.closing,
)
const coupleFullNames = computed(
  () => `${invitation.groom.fullName} & ${invitation.bride.fullName}`,
)
</script>

<template>
  <section ref="sectionRef" class="closing-section" aria-label="Penutup undangan">
    <div class="closing-section__card" data-reveal="up">
      <div data-reveal="scale" data-reveal-stagger="0">
        <BotanicalCrest variant="crest" />
      </div>

      <p class="closing-section__text" data-reveal="up" data-reveal-stagger="1">
        {{ closingText }}
      </p>

      <p class="closing-section__salam" data-reveal="up" data-reveal-stagger="2">
        {{ invitation.copy.salamClosing }}
      </p>

      <div class="closing-section__sign" data-reveal="scale" data-reveal-stagger="3">
        <p class="closing-section__signoff">{{ invitation.copy.signOff }}</p>
        <p class="closing-section__signature">{{ invitation.copy.signatory }}</p>
        <p class="closing-section__names">{{ coupleFullNames }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.closing-section {
  width: 100%;
  padding: 4rem 1.25rem 4.5rem;
  background: linear-gradient(
    180deg,
    rgba(246, 239, 226, 0.9) 0%,
    rgba(242, 233, 219, 0.92) 60%,
    rgba(235, 223, 205, 0.88) 100%
  );
  color: var(--color-ink);
  text-align: center;
}

.closing-section__card {
  max-width: 22.5rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

.closing-section__text {
  margin: 0;
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--color-ink);
}

.closing-section__salam {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--color-ink);
}

.closing-section__sign {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.closing-section__signoff,
.closing-section__signature {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-ink);
}

.closing-section__names {
  margin: 0.25rem 0 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.15rem, 9.5cqw, 2.75rem);
  line-height: 1.15;
  color: var(--color-maroon);
}
</style>
