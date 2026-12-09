<script setup lang="ts">
import { computed } from 'vue'

import bloomCream from '../assets/scene/flower-7.webp'
import bloomDahlia from '../assets/scene/flower-8.webp'
import bloomCluster from '../assets/scene/flower-5.webp'
import bloomRight from '../assets/scene/flower-3.webp'
import canopyLush from '../assets/scene/tree-9.webp'
import canopyMaroon from '../assets/scene/tree-11.webp'
import canopyGold from '../assets/scene/tree-12.webp'
import banana from '../assets/scene/tree-8.webp'
import CoverArch from './CoverArch.vue'
import { invitation, invitationLabel } from '../data/invitation'
import { parseEventFilter } from '../utils/guest'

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

// Document label follows the invitation kind from `?e=` (default from invitation data).
const label = invitationLabel(parseEventFilter(window.location.search, invitation.defaultEvent))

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
    <!-- Outer botanical frame around the cream arch card -->
    <div class="cover__frame" aria-hidden="true">
      <img class="cf cf--tl" :src="canopyLush" alt="" decoding="async" />
      <img class="cf cf--tr" :src="canopyLush" alt="" decoding="async" />
      <img class="cf cf--sl" :src="canopyGold" alt="" decoding="async" />
      <img class="cf cf--sr" :src="canopyGold" alt="" decoding="async" />
      <img class="cf cf--ml" :src="canopyMaroon" alt="" decoding="async" />
      <img class="cf cf--mr" :src="canopyMaroon" alt="" decoding="async" />
      <img class="cf cf--bl-leaf" :src="banana" alt="" decoding="async" />
      <img class="cf cf--br-leaf" :src="banana" alt="" decoding="async" />
      <img class="cf cf--b1" :src="bloomCluster" alt="" decoding="async" />
      <img class="cf cf--b2" :src="bloomCluster" alt="" decoding="async" />
      <img class="cf cf--d1" :src="bloomDahlia" alt="" decoding="async" />
      <img class="cf cf--d2" :src="bloomRight" alt="" decoding="async" />
      <img class="cf cf--d3" :src="bloomDahlia" alt="" decoding="async" />
      <img class="cf cf--c1" :src="bloomCream" alt="" decoding="async" />
      <img class="cf cf--c2" :src="bloomCream" alt="" decoding="async" />
    </div>

    <!-- Cream arch card -->
    <div class="cover__card">
      <CoverArch :initials="initials" />

      <p class="cover__eyebrow">{{ label }}</p>
      <h1 class="cover__names">{{ couple }}</h1>

      <p class="cover__to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
      <p class="cover__guest">{{ guestName }}</p>

      <button class="cover__button" type="button" :disabled="disabled" @click="$emit('open')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z"
            stroke="currentColor"
            stroke-width="1.8"
          />
          <path
            d="m5 8 7 5 7-5"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        Buka Undangan
      </button>
    </div>
  </section>
</template>

<style scoped>
.cover {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100dvh;
  z-index: 91;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3.5rem 1.5rem 5.5rem;
  text-align: center;
  background-color: #d5c8b4;
  background-image:
    radial-gradient(60% 45% at 50% 40%, rgba(250, 244, 236, 0.72) 0%, rgba(250, 244, 236, 0) 75%),
    linear-gradient(180deg, #dfd4c3 0%, #cbbca6 55%, #bcac95 100%);
  color: var(--color-ink);
  overflow: hidden;
}

.cover__frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.cf {
  position: absolute;
  display: block;
  height: auto;
  pointer-events: none;
}

.cf--tl {
  left: -14%;
  top: -12%;
  width: 52%;
  transform: rotate(168deg);
}

.cf--tr {
  right: -14%;
  top: -12%;
  width: 52%;
  transform: scaleX(-1) rotate(168deg);
}

.cf--sl {
  left: -28%;
  top: 8%;
  width: 48%;
  transform: rotate(98deg);
}

.cf--sr {
  right: -28%;
  top: 8%;
  width: 48%;
  transform: scaleX(-1) rotate(98deg);
}

.cf--ml {
  left: -32%;
  top: 38%;
  width: 44%;
  transform: rotate(42deg);
}

.cf--mr {
  right: -32%;
  top: 38%;
  width: 44%;
  transform: scaleX(-1) rotate(42deg);
}

.cf--bl-leaf {
  left: -14%;
  bottom: 4%;
  width: 46%;
  transform: rotate(14deg);
}

.cf--br-leaf {
  right: -14%;
  bottom: 4%;
  width: 46%;
  transform: scaleX(-1) rotate(14deg);
}

.cf--b1 {
  left: -4%;
  bottom: 0;
  width: 54%;
}

.cf--b2 {
  right: -4%;
  bottom: 0;
  width: 54%;
  transform: scaleX(-1);
}

.cf--d1 {
  left: 6%;
  bottom: 2%;
  width: 24%;
}

.cf--d2 {
  left: 38%;
  bottom: 1%;
  width: 25%;
}

.cf--d3 {
  right: 6%;
  bottom: 2%;
  width: 24%;
  transform: scaleX(-1);
}

.cf--c1 {
  left: -5%;
  bottom: -5%;
  width: 24%;
}

.cf--c2 {
  right: -5%;
  bottom: -5%;
  width: 24%;
  transform: scaleX(-1);
}

.cover__card {
  position: relative;
  z-index: 0;
  width: min(26rem, 84cqw);
  min-height: min(41rem, 82cqh);
  padding: 2.75rem 1.5rem 3.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  border-radius: 999px 999px 18px 18px;
  border: 2px solid #9c7d4d;
  background: linear-gradient(180deg, rgba(250, 245, 237, 0.96) 0%, rgba(242, 233, 219, 0.95) 100%);
  box-shadow: 0 12px 34px rgba(58, 22, 28, 0.16);
}

.cover__eyebrow {
  margin: 0.65rem 0 0;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.78rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-ink);
  opacity: 0.85;
}

.cover__names {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.1rem, 10.5cqw, 2.85rem);
  line-height: 1.1;
  color: var(--color-maroon);
}

.cover__to {
  margin: 1rem 0 0;
  font-family: var(--font-body);
  font-size: 0.75rem;
  color: var(--color-ink);
  opacity: 0.78;
}

.cover__guest {
  margin: 0;
  max-width: 100%;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 1.15rem;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.cover__button {
  margin-top: 1rem;
  padding: 0.7rem 1.5rem;
  border: 0;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-family: var(--font-body);
  font-size: 0.78rem;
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

/* Short viewports (e.g. 1366x600): keep every cover line and the button visible. */
@media (max-height: 720px) {
  .cover {
    padding: 1.25rem 1rem 1.5rem;
  }

  .cover__card {
    width: min(23rem, 90cqw);
    min-height: 0;
    padding: 1.15rem 1rem 1.4rem;
    gap: 0.25rem;
    border-radius: 999px 999px 14px 14px;
  }

  .cover__card :deep(.arch) {
    width: min(7.6rem, 42cqw);
  }

  .cover__eyebrow {
    margin-top: 0.35rem;
    font-size: 0.68rem;
  }

  .cover__names {
    font-size: clamp(1.65rem, 8.5cqw, 2.2rem);
  }

  .cover__to {
    margin-top: 0.45rem;
    font-size: 0.66rem;
  }

  .cover__guest {
    font-size: 0.98rem;
  }

  .cover__button {
    margin-top: 0.5rem;
    padding: 0.5rem 1.15rem;
    font-size: 0.7rem;
  }
}
</style>
