<script setup lang="ts">
import { ref } from 'vue'

import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
</script>

<template>
  <section ref="sectionRef" class="card-section" aria-labelledby="doa-heading">
    <div class="maroon-card" data-reveal="up">
      <h2 id="doa-heading" class="maroon-card__title" data-reveal="down" data-reveal-stagger="0">
        {{ invitation.doa.title }}
      </h2>

      <p class="doa__arabic" dir="rtl" lang="ar" data-reveal="up" data-reveal-stagger="1">
        {{ invitation.doa.arabic }}
      </p>

      <p v-if="invitation.doa.transliteration" class="doa__translit" data-reveal="up" data-reveal-stagger="2">
        {{ invitation.doa.transliteration }}
      </p>

      <p class="doa__meaning" data-reveal="up" data-reveal-stagger="3">
        “{{ invitation.doa.translation }}”
      </p>

      <p class="doa__source" data-reveal="scale" data-reveal-stagger="4">
        — {{ invitation.doa.source }} —
      </p>
    </div>
  </section>
</template>

<style scoped>
.card-section {
  width: 100%;
  padding: 1.25rem 1.25rem;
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
  gap: 0.95rem;
}

.maroon-card__title {
  margin: 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.65rem, 6.8cqw, 2rem);
  line-height: 1.2;
  letter-spacing: 0.08em;
  color: var(--color-on-dark);
}

.doa__arabic {
  margin: 0.35rem 0 0;
  font-family: 'Amiri', 'Scheherazade New', 'Traditional Arabic', serif;
  font-size: 1.45rem;
  line-height: 2;
  color: var(--color-on-dark);
}

.doa__translit {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--color-cream);
}

.doa__meaning {
  margin: 0;
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.875rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.92);
}

.doa__source {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 0.9375rem;
  letter-spacing: 0.04em;
  color: var(--color-cream);
}
</style>
