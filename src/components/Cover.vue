<script setup lang="ts">
import { computed } from 'vue'

import CoverArch from './CoverArch.vue'
import { invitation } from '../data/invitation'

withDefaults(
  defineProps<{
    guestName: string
    /** Disabled after the first click so the sequence cannot be triggered twice. */
    disabled?: boolean
  }>(),
  { disabled: false },
)

defineEmits<{
  open: []
}>()

const couple = computed(
  () => `${invitation.groom.nickname} & ${invitation.bride.nickname}`,
)

// Initials come from the couple nicknames in invitation.ts (never hardcoded text).
const initials = computed(() => {
  const letters = [invitation.groom.nickname, invitation.bride.nickname]
    .map((name) => name.trim().charAt(0).toUpperCase())
    .filter(Boolean)
  return letters.join(' & ')
})
</script>

<template>
  <section class="cover">
    <CoverArch :initials="initials" />

    <p class="cover__eyebrow">The Wedding of</p>
    <h1 class="cover__names">{{ couple }}</h1>

    <p class="cover__to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
    <p class="cover__guest">{{ guestName }}</p>

    <button class="cover__button" type="button" :disabled="disabled" @click="$emit('open')">
      Buka Undangan
    </button>
  </section>
</template>

<style scoped>
.cover {
  position: fixed;
  inset: 0;
  z-index: 91;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem 1.5rem;
  text-align: center;
  background-color: var(--color-maroon);
  color: var(--color-on-dark);
}

.cover__eyebrow {
  margin: 0.5rem 0 0;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.85;
}

.cover__names {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.25rem, 13vw, 3.5rem);
  line-height: 1.1;
}

.cover__to {
  margin: 1.25rem 0 0;
  font-family: var(--font-body);
  font-size: 0.75rem;
  opacity: 0.8;
}

.cover__guest {
  margin: 0;
  max-width: 100%;
  font-family: var(--font-body);
  font-size: 1.25rem;
  overflow-wrap: anywhere;
}

.cover__button {
  margin-top: 1.25rem;
  padding: 0.7rem 1.5rem;
  border: 0;
  cursor: pointer;
  font-family: var(--font-body);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-on-dark);
  background: var(--gradient-button);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.cover__button:hover {
  opacity: 0.92;
}

.cover__button:active {
  transform: scale(0.97);
}

.cover__button:disabled {
  opacity: 0.55;
  cursor: default;
}

/* Set by the parent once the sequence starts, so the faded cover never blocks input. */
.cover.is-dismissed {
  pointer-events: none;
}
</style>
