<script setup lang="ts">
import { computed, inject, ref } from 'vue'

import BotanicalCrest from '../components/BotanicalCrest.vue'
import Countdown from '../components/Countdown.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'
import { EVENT_FILTER_KEY } from '../utils/guest'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
const eventFilter = inject(EVENT_FILTER_KEY, 'both')

// Akad guests get the client's akad invitation paragraph; other kinds keep the existing copy.
const intro = computed(() =>
  eventFilter === 'akad' ? invitation.copy.akadIntro : invitation.saveTheDateIntro,
)
</script>

<template>
  <section ref="sectionRef" class="save-date" aria-labelledby="save-date-heading">
    <div class="save-date__inner">
      <div data-reveal="scale" data-reveal-stagger="0">
        <BotanicalCrest variant="crest" />
      </div>

      <h2 id="save-date-heading" class="save-date__title" data-reveal="down" data-reveal-stagger="1">
        {{ invitation.saveTheDateTitle }}
      </h2>

      <Countdown
        :akad="invitation.akad"
        :receptions="invitation.receptions"
        :event-filter="eventFilter"
        :labels="{
          akadLabel: invitation.countdownTargetAkadLabel,
          receptionLabel: invitation.countdownTargetReceptionLabel,
          completedTitle: invitation.countdownCompletedTitle,
          completedText: invitation.countdownCompletedText,
        }"
      />

      <p class="save-date__intro" data-reveal="up" data-reveal-stagger="2">
        {{ intro }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.save-date {
  width: 100%;
  padding: 3.5rem 1.25rem;
  background: var(--color-maroon);
  color: var(--color-on-dark);
  text-align: center;
}

.save-date__inner {
  max-width: 23rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.35rem;
}

.save-date__title {
  margin: 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.8rem, 7.5cqw, 2.2rem);
  letter-spacing: 0.08em;
  color: var(--color-on-dark);
}

.save-date__intro {
  margin: 0.25rem 0 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.92);
}
</style>
