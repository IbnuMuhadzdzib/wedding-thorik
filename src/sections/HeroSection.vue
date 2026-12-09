<script setup lang="ts">
import { inject, ref } from 'vue'

import { invitation, invitationLabel } from '../data/invitation'
import { formatDateID, formatScheduleClockID } from '../utils/datetime'
import { EVENT_FILTER_KEY } from '../utils/guest'

const heroRef = ref<HTMLElement | null>(null)
const eventFilter = inject(EVENT_FILTER_KEY, 'both')
const label = invitationLabel(eventFilter)
const weddingDate = formatDateID(invitation.weddingDateISO)
const weddingClock = formatScheduleClockID(invitation.akad)

function focus(): void {
  heroRef.value?.focus({ preventScroll: true })
}

defineExpose({ focus })
</script>

<template>
  <section ref="heroRef" class="content__hero" tabindex="-1">
    <p class="content__eyebrow">{{ label }}</p>
    <h1 class="content__names" :aria-label="`${invitation.groom.nickname} & ${invitation.bride.nickname}`">
      <span class="content__name">{{ invitation.groom.nickname }}</span>
      <span class="content__amp">&amp;</span>
      <span class="content__name">{{ invitation.bride.nickname }}</span>
    </h1>
    <p v-if="invitation.hashtag" class="content__hashtag">{{ invitation.hashtag }}</p>
    <p class="content__date">{{ weddingDate }}</p>
    <p v-if="weddingClock" class="content__time">{{ weddingClock }}</p>
    <div class="content__scroll-cue" aria-hidden="true">
      <svg width="10" height="14" viewBox="0 0 10 14" fill="none">
        <path
          d="M5 1v11M1 8.5L5 12.5L9 8.5"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>
  </section>
</template>

<style scoped>
.content__hero {
  box-sizing: border-box;
  width: 100%;
  min-height: 100cqh;
  padding: 10.8cqh 18% 36cqh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  text-align: center;
  color: var(--color-ink);
}

.content__hero:focus {
  outline: none;
}

.content__eyebrow {
  margin: 0 0 1rem;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-ink);
}

.content__names {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.65rem, 12cqw, 3.45rem);
  line-height: 1.05;
  color: var(--color-maroon);
}

.content__name {
  display: block;
}

.content__amp {
  display: block;
  font-size: 0.54em;
  line-height: 1.2;
}

.content__hashtag {
  margin: 2.3rem 0 0.75rem;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  letter-spacing: 0.02em;
  color: var(--color-ink);
}

.content__date {
  margin: 2rem 0 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: clamp(1.05rem, 4.4cqw, 1.3rem);
  letter-spacing: 0.08em;
  color: var(--color-ink);
}

.content__time {
  margin: 0.4rem 0 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: clamp(1.05rem, 4.4cqw, 1.3rem);
  letter-spacing: 0.08em;
  color: var(--color-ink);
}

.content__hashtag + .content__date {
  margin-top: 0;
}

.content__scroll-cue {
  margin-top: 1.75rem;
  width: 1.45rem;
  height: 2.3rem;
  border-radius: 999px;
  border: 1px solid rgba(33, 37, 41, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-ink);
  opacity: 0.78;
}
</style>
