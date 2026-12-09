<script setup lang="ts">
import { ref } from 'vue'

import BotanicalCrest from '../components/BotanicalCrest.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
</script>

<template>
  <section ref="sectionRef" class="verse-section" aria-labelledby="verse-heading">
    <div class="verse-section__card">
      <div data-reveal="scale" data-reveal-stagger="0">
        <BotanicalCrest variant="crest" />
      </div>

      <p
        v-if="invitation.copy.bismillah"
        class="verse-section__bismillah"
        dir="rtl"
        lang="ar"
        data-reveal="up"
        data-reveal-stagger="1"
      >
        {{ invitation.copy.bismillah }}
      </p>

      <h2 id="verse-heading" class="verse-section__title" data-reveal="down" data-reveal-stagger="2">
        {{ invitation.verse.title }}
      </h2>

      <p
        v-if="invitation.verse.arabic"
        class="verse-section__arabic"
        dir="rtl"
        lang="ar"
        data-reveal="up"
        data-reveal-stagger="3"
      >
        {{ invitation.verse.arabic }}
      </p>

      <blockquote class="verse-section__quote" data-reveal="up" data-reveal-stagger="4">
        “{{ invitation.verse.translation }}”
      </blockquote>

      <p class="verse-section__source" data-reveal="scale" data-reveal-stagger="5">
        — {{ invitation.verse.source }} —
      </p>
    </div>
  </section>
</template>

<style scoped>
.verse-section {
  width: 100%;
  padding: 3.5rem 1.25rem;
  background: linear-gradient(
    180deg,
    rgba(246, 239, 226, 0.88) 0%,
    rgba(242, 233, 219, 0.94) 50%,
    rgba(235, 223, 205, 0.88) 100%
  );
  border-top: 1px solid rgba(156, 125, 77, 0.35);
  border-bottom: 1px solid rgba(156, 125, 77, 0.35);
  color: var(--color-ink);
}

.verse-section__card {
  max-width: 23rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.15rem;
  text-align: center;
}

.verse-section__title {
  margin: 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.85rem, 8cqw, 2.25rem);
  letter-spacing: 0.08em;
  color: var(--color-maroon);
}

.verse-section__bismillah {
  margin: 0;
  font-family: var(--font-arabic);
  font-size: 1.5rem;
  line-height: 2.2;
  color: var(--color-maroon);
}

.verse-section__arabic {
  margin: 0;
  font-family: var(--font-arabic);
  font-size: 1.35rem;
  line-height: 2;
  color: var(--color-maroon-deep);
}

.verse-section__quote {
  margin: 0;
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--color-ink);
}

.verse-section__source {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.0625rem;
  letter-spacing: 0.04em;
  color: var(--color-maroon);
}
</style>
