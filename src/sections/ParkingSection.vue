<script setup lang="ts">
import { ref } from 'vue'

import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
</script>

<template>
  <section ref="sectionRef" class="card-section" aria-labelledby="parking-heading">
    <div class="maroon-card" data-reveal="up">
      <h2 id="parking-heading" class="maroon-card__title" data-reveal="down" data-reveal-stagger="0">
        {{ invitation.parkingTitle }}
      </h2>

      <div class="parking__icon" aria-hidden="true" data-reveal="scale" data-reveal-stagger="1">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="1.8" />
          <path d="M9.5 16V8h3.5a2.5 2.5 0 0 1 0 5H9.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>

      <p class="maroon-card__text" data-reveal="up" data-reveal-stagger="2">
        {{ invitation.parkingInfo }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.card-section {
  width: 100%;
  padding: 1.25rem 1.25rem 2.75rem;
}

.maroon-card {
  max-width: 22.5rem;
  margin: 0 auto;
  padding: 2.25rem 1.5rem;
  border-radius: 1rem;
  background: rgba(100, 31, 43, 0.94);
  border: 1px solid rgba(242, 233, 219, 0.55);
  box-shadow:
    inset 0 0 0 4px rgba(100, 31, 43, 0.9),
    inset 0 0 0 5px rgba(242, 233, 219, 0.35),
    0 12px 28px rgba(34, 8, 13, 0.25);
  color: var(--color-on-dark);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
}

.maroon-card__title {
  margin: 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.65rem, 6.8cqw, 2rem);
  letter-spacing: 0.08em;
  color: var(--color-on-dark);
}

.parking__icon {
  color: var(--color-cream);
}

.maroon-card__text {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.92);
}
</style>
