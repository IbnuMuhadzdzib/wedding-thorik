<script setup lang="ts">
import { ref } from 'vue'

import tehDev96 from '../assets/maker/teh-dev-96.webp'
import tehDev192 from '../assets/maker/teh-dev-192.webp'
import { useReveal } from '../composables/useReveal'
import { maker } from '../config/maker'

const creditRef = ref<HTMLElement | null>(null)
useReveal(creditRef)
</script>

<template>
  <div v-if="maker.enabled" ref="creditRef" class="maker-credit">
    <div class="maker-credit__rule" aria-hidden="true"></div>

    <p class="maker-credit__by" data-reveal="up" data-reveal-stagger="0">
      {{ maker.prefixText }} <span class="maker-credit__name">{{ maker.name }}</span>
    </p>

    <p class="maker-credit__tagline" data-reveal="up" data-reveal-stagger="1">
      {{ maker.tagline }}
    </p>

    <nav class="maker-credit__links" aria-label="Tautan pembuat undangan" data-reveal="up" data-reveal-stagger="2">
      <a
        v-for="link in maker.links"
        :key="link.id"
        class="maker-pill"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="link.ariaLabel"
      >
        <span class="maker-pill__badge" aria-hidden="true">
          <img
            v-if="link.icon === 'teh-dev'"
            class="maker-pill__img"
            :src="tehDev96"
            :srcset="`${tehDev96} 1x, ${tehDev192} 2x`"
            alt=""
            width="96"
            height="96"
            loading="lazy"
            decoding="async"
          />

          <svg v-else-if="link.icon === 'portfolio'" width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path
              d="M10.5 13.5a4 4 0 0 0 5.66 0l2.83-2.83a4 4 0 0 0-5.66-5.66l-1.42 1.41"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path
              d="M13.5 10.5a4 4 0 0 0-5.66 0l-2.83 2.83a4 4 0 0 0 5.66 5.66l1.42-1.41"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>

          <svg v-else-if="link.icon === 'instagram'" width="14" height="14" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="2" />
            <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2" />
            <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
          </svg>

          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path
              d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5Z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <path
              d="M9.5 9.5c.3 1.7 2.3 3.7 4 4l1.1-.9c.3-.2.7-.2 1 0l1.3.9c.3.2.4.7.2 1-.5.8-1.4 1.3-2.4 1.2-2.6-.3-5.2-2.9-5.5-5.5-.1-1 .4-1.9 1.2-2.4.3-.2.8-.1 1 .2l.9 1.3c.2.3.2.7 0 1l-.8.8Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span class="maker-pill__label">{{ link.label }}</span>
      </a>
    </nav>
  </div>
</template>

<style scoped>
.maker-credit {
  width: 100%;
  max-width: 22.5rem;
  margin: 1.5rem auto 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  text-align: center;
}

.maker-credit__rule {
  width: 68%;
  height: 1px;
  margin-bottom: 0.5rem;
  background: rgba(250, 245, 237, 0.24);
}

.maker-credit__by {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.78rem;
  letter-spacing: 0.02em;
  color: rgba(250, 245, 237, 0.92);
}

.maker-credit__name {
  font-weight: 600;
  color: var(--color-cream);
}

.maker-credit__tagline {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.75rem;
  line-height: 1.55;
  color: rgba(250, 245, 237, 0.88);
}

.maker-credit__links {
  margin-top: 0.4rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.maker-pill {
  min-height: 2.75rem; /* 44px minimum touch target */
  padding: 0.35rem 0.85rem 0.35rem 0.4rem;
  border-radius: 999px;
  border: 1px solid rgba(250, 245, 237, 0.38);
  background: rgba(255, 255, 255, 0.07);
  color: var(--color-cream);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.75rem;
  transition:
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease,
    background-color 0.2s ease;
}

.maker-pill:hover {
  background: rgba(255, 255, 255, 0.14);
}

.maker-pill:active {
  transform: scale(0.96);
}

.maker-pill:focus-visible {
  outline: 2.5px solid var(--color-cream);
  outline-offset: 2px;
}

.maker-pill__badge {
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 999px;
  background: var(--color-cream);
  color: var(--color-maroon);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 0.2rem;
}

.maker-pill__img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.maker-pill__label {
  white-space: nowrap;
}
</style>
