<script setup lang="ts">
import { ref } from 'vue'

import BotanicalCrest from '../components/BotanicalCrest.vue'
import { useReveal } from '../composables/useReveal'
import { invitation, type Parent, type Person } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)

function formatParent(parent: Parent): string {
  return parent.deceased ? `Alm. ${parent.name}` : parent.name
}

function parentLine(person: Person): string {
  return `${person.childOrderText} dari ${formatParent(person.father)} & ${formatParent(person.mother)}`
}
</script>

<template>
  <section ref="sectionRef" class="couple-section" aria-labelledby="couple-heading">
    <div class="couple-card" data-reveal="up">
      <div class="couple-card__pattern couple-card__pattern--top" aria-hidden="true"></div>

      <div class="couple-card__inner">
        <div data-reveal="scale" data-reveal-stagger="0">
          <BotanicalCrest variant="bouquet" />
        </div>

        <h2 id="couple-heading" class="couple-card__title" data-reveal="down" data-reveal-stagger="1">
          {{ invitation.coupleTitle }}
        </h2>

        <p class="couple-card__intro" data-reveal="up" data-reveal-stagger="2">
          {{ invitation.coupleIntro }}
        </p>

        <!-- Groom (text only, no portrait/avatar) -->
        <div class="person" data-reveal="left" data-reveal-stagger="1">
          <p class="person__nickname">{{ invitation.groom.nickname }}</p>
          <h3 class="person__fullname">{{ invitation.groom.fullName }}</h3>
          <p class="person__parents">{{ parentLine(invitation.groom) }}</p>
          <a
            v-if="invitation.groom.instagram && invitation.groom.instagramUrl"
            class="person__ig"
            :href="invitation.groom.instagramUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.9" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.9" />
              <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
            </svg>
            {{ invitation.groom.instagram }}
          </a>
        </div>

        <div class="couple-divider" aria-hidden="true" data-reveal="scale" data-reveal-stagger="2">
          <span class="couple-divider__rule"></span>
          <span class="couple-divider__amp">&amp;</span>
          <span class="couple-divider__rule"></span>
        </div>

        <!-- Bride (text only, no portrait/avatar) -->
        <div class="person" data-reveal="right" data-reveal-stagger="1">
          <p class="person__nickname">{{ invitation.bride.nickname }}</p>
          <h3 class="person__fullname">{{ invitation.bride.fullName }}</h3>
          <p class="person__parents">{{ parentLine(invitation.bride) }}</p>
          <a
            v-if="invitation.bride.instagram && invitation.bride.instagramUrl"
            class="person__ig"
            :href="invitation.bride.instagramUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.9" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.9" />
              <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
            </svg>
            {{ invitation.bride.instagram }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.couple-section {
  width: 100%;
  padding: 3rem 1.25rem 3.5rem;
}

.couple-card {
  position: relative;
  max-width: 22.5rem;
  margin: 0 auto;
  padding: 3.25rem 1.4rem 3.25rem;
  border-radius: 999px 999px 1.75rem 1.75rem;
  border: 2px solid var(--color-gold-border);
  background: linear-gradient(180deg, rgba(250, 245, 237, 0.96) 0%, rgba(242, 233, 219, 0.96) 100%);
  box-shadow:
    inset 0 0 0 3px rgba(255, 255, 255, 0.55),
    0 14px 36px rgba(42, 14, 19, 0.16);
  color: var(--color-ink);
  text-align: center;
  overflow: hidden;
}

.couple-card__pattern--top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 11rem;
  pointer-events: none;
  opacity: 0.18;
  background-image: radial-gradient(circle at 50% 25%, rgba(156, 125, 77, 0.35), transparent 72%);
}

.couple-card__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

.couple-card__title {
  margin: 0.25rem 0 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.65rem, 7cqw, 2rem);
  line-height: 1.2;
  color: var(--color-maroon);
}

.couple-card__intro {
  margin: 0;
  font-family: var(--font-body);
  font-style: italic;
  font-size: 0.875rem;
  line-height: 1.65;
  color: var(--color-ink);
}

.person {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.5rem 0;
}

.person__nickname {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.15rem, 9.5cqw, 2.6rem);
  line-height: 1.1;
  color: var(--color-maroon);
  overflow-wrap: anywhere;
}

.person__fullname {
  margin: 0.2rem 0 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.35rem;
  line-height: 1.25;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.person__parents {
  margin: 0.15rem 0 0.45rem;
  font-family: var(--font-body);
  font-size: 0.8125rem;
  line-height: 1.55;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.person__ig {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1.15rem;
  border-radius: 999px;
  text-decoration: none;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--color-on-dark);
  background: var(--gradient-button);
  box-shadow: 0 4px 12px rgba(100, 31, 43, 0.22);
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.person__ig:hover {
  opacity: 0.92;
}

.person__ig:active {
  transform: scale(0.97);
}

.person__ig:focus-visible {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 3px;
}

.couple-divider {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  width: 72%;
  margin: 0.35rem 0;
}

.couple-divider__rule {
  flex: 1;
  height: 1px;
  background: rgba(100, 31, 43, 0.35);
}

.couple-divider__amp {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 2.1rem;
  line-height: 1;
  color: var(--color-maroon);
}
</style>
