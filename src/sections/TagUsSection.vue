<script setup lang="ts">
import { ref } from 'vue'

import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
</script>

<template>
  <section ref="sectionRef" class="card-section" aria-labelledby="tag-us-heading">
    <div class="maroon-card" data-reveal="up">
      <h2 id="tag-us-heading" class="maroon-card__title" data-reveal="down" data-reveal-stagger="0">
        {{ invitation.tagUsTitle }}
      </h2>

      <p class="maroon-card__text" data-reveal="up" data-reveal-stagger="1">
        {{ invitation.tagUsIntro }}
      </p>

      <div
        v-if="invitation.groom.instagram || invitation.bride.instagram"
        class="tag-us__handles"
        data-reveal="scale"
        data-reveal-stagger="2"
      >
        <a
          v-if="invitation.groom.instagram && invitation.groom.instagramUrl"
          class="tag-us__handle"
          :href="invitation.groom.instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ invitation.groom.instagram }}
        </a>
        <span v-if="invitation.groom.instagram && invitation.bride.instagram" class="tag-us__sep" aria-hidden="true">&amp;</span>
        <a
          v-if="invitation.bride.instagram && invitation.bride.instagramUrl"
          class="tag-us__handle"
          :href="invitation.bride.instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ invitation.bride.instagram }}
        </a>
      </div>

      <p v-if="invitation.hashtag" class="tag-us__hashtag" data-reveal="scale" data-reveal-stagger="3">
        {{ invitation.hashtag }}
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
  gap: 1rem;
}

.maroon-card__title {
  margin: 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.7rem, 7cqw, 2.05rem);
  letter-spacing: 0.08em;
  color: var(--color-on-dark);
}

.maroon-card__text {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.92);
}

.tag-us__handles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.tag-us__handle {
  padding: 0.45rem 0.95rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  background: rgba(255, 255, 255, 0.1);
  color: var(--color-on-dark);
  text-decoration: none;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.tag-us__handle:hover {
  opacity: 0.9;
}

.tag-us__handle:active {
  transform: scale(0.97);
}

.tag-us__handle:focus-visible {
  outline: 2px solid var(--color-on-dark);
  outline-offset: 2px;
}

.tag-us__sep {
  font-family: var(--font-display);
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.85);
}

.tag-us__hashtag {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.03em;
  color: var(--color-cream);
}
</style>
