<script setup lang="ts">
import { computed } from 'vue'

import bloomCream from '../assets/scene/flower-7.webp'
import bloomDahlia from '../assets/scene/flower-8.webp'
import canopy2 from '../assets/scene/canopy-2.webp'
import { scheduleTargetISO, type Schedule } from '../data/invitation'
import { formatDayMonthYearID, formatScheduleTimeID, formatWeekdayID } from '../utils/datetime'

const props = defineProps<{
  schedule: Schedule
}>()

const targetISO = computed(() => scheduleTargetISO(props.schedule))
const weekday = computed(() => formatWeekdayID(targetISO.value))
const fullDate = computed(() => formatDayMonthYearID(targetISO.value))
const timeRange = computed(() => formatScheduleTimeID(props.schedule))
</script>

<template>
  <article class="event-card" data-reveal="up">
    <!-- Botanical corner framing (lazy-loaded WebP) -->
    <div class="event-card__ornaments" aria-hidden="true">
      <img
        class="eco eco--tl"
        :src="canopy2"
        alt=""
        width="576"
        height="900"
        loading="lazy"
        decoding="async"
      />
      <img
        class="eco eco--tr"
        :src="canopy2"
        alt=""
        width="576"
        height="900"
        loading="lazy"
        decoding="async"
      />
      <img
        class="eco eco--bl"
        :src="bloomDahlia"
        alt=""
        width="700"
        height="700"
        loading="lazy"
        decoding="async"
      />
      <img
        class="eco eco--br"
        :src="bloomDahlia"
        alt=""
        width="700"
        height="700"
        loading="lazy"
        decoding="async"
      />
      <img
        class="eco eco--bc"
        :src="bloomCream"
        alt=""
        width="700"
        height="700"
        loading="lazy"
        decoding="async"
      />
    </div>

    <div class="event-card__body">
      <h2 class="event-card__title" data-reveal="down" data-reveal-stagger="0">
        {{ schedule.label }}
      </h2>
      <p v-if="schedule.sessionLabel" class="event-card__session" data-reveal="down" data-reveal-stagger="1">
        {{ schedule.sessionLabel }}
      </p>

      <div class="event-card__when" data-reveal="up" data-reveal-stagger="1">
        <p class="event-card__weekday">{{ weekday }}</p>
        <p class="event-card__date">{{ fullDate }}</p>
        <p v-if="timeRange" class="event-card__time">{{ timeRange }}</p>
      </div>

      <div class="event-card__divider" aria-hidden="true" data-reveal="scale" data-reveal-stagger="2">
        <span class="event-card__rule"></span>
        <svg class="event-card__venue-icon" width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z"
            fill="currentColor"
          />
        </svg>
        <span class="event-card__rule"></span>
      </div>

      <div class="event-card__venue" data-reveal="up" data-reveal-stagger="2">
        <h3 v-if="schedule.venue.name" class="event-card__venue-name">{{ schedule.venue.name }}</h3>
        <p class="event-card__address">{{ schedule.venue.address }}</p>
      </div>

      <a
        class="event-card__maps"
        :href="schedule.venue.mapsUrl"
        target="_blank"
        rel="noopener noreferrer"
        data-reveal="scale"
        data-reveal-stagger="3"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z"
            stroke="currentColor"
            stroke-width="2"
          />
          <circle cx="12" cy="10" r="2.5" fill="currentColor" />
        </svg>
        Google Maps
      </a>
    </div>
  </article>
</template>

<style scoped>
.event-card {
  position: relative;
  width: 100%;
  max-width: 22rem;
  margin: 0 auto;
  padding: 2.75rem 1.5rem 4.25rem;
  border-radius: 3.5rem 3.5rem 2rem 2rem;
  border: 2px solid var(--color-maroon);
  background: linear-gradient(180deg, rgba(250, 245, 237, 0.96) 0%, rgba(242, 233, 219, 0.96) 100%);
  box-shadow:
    inset 0 0 0 3px rgba(156, 125, 77, 0.45),
    0 12px 30px rgba(42, 14, 19, 0.16);
  color: var(--color-ink);
  text-align: center;
  overflow: hidden;
}

.event-card__ornaments {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.eco {
  position: absolute;
  height: auto;
  pointer-events: none;
}

.eco--tl {
  top: -15%;
  left: -17%;
  width: 36%;
  opacity: 0.42;
  transform: rotate(150deg);
}

.eco--tr {
  top: -15%;
  right: -17%;
  width: 36%;
  opacity: 0.42;
  transform: scaleX(-1) rotate(150deg);
}

.eco--bl {
  bottom: -6%;
  left: -8%;
  width: 32%;
  opacity: 0.9;
}

.eco--br {
  bottom: -6%;
  right: -8%;
  width: 32%;
  opacity: 0.9;
  transform: scaleX(-1);
}

.eco--bc {
  bottom: -8%;
  left: 34%;
  width: 32%;
  opacity: 0.85;
}

.event-card__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

.event-card__title {
  margin: 0;
  font-family: var(--font-script);
  font-weight: 400;
  font-size: clamp(2.3rem, 9.5cqw, 2.75rem);
  line-height: 1.15;
  color: var(--color-maroon);
}

.event-card__session {
  margin: -0.45rem 0 0;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.04em;
  color: var(--color-maroon-deep);
}

.event-card__when {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.event-card__weekday,
.event-card__date {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.25rem;
  line-height: 1.25;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-ink);
}

.event-card__time {
  margin: 0.25rem 0 0;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.9375rem;
  font-variant-numeric: tabular-nums;
  color: var(--color-maroon-deep);
}

.event-card__divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 68%;
  margin: 0.25rem 0;
  color: var(--color-maroon);
}

.event-card__rule {
  flex: 1;
  height: 1px;
  background: rgba(100, 31, 43, 0.35);
}

.event-card__venue {
  max-width: 100%;
}

.event-card__venue-name {
  margin: 0 0 0.4rem;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.event-card__address {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.55;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.event-card__maps {
  margin-top: 0.5rem;
  padding: 0.65rem 1.4rem;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  text-decoration: none;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--color-on-dark);
  background: var(--gradient-button);
  box-shadow: 0 6px 16px rgba(100, 31, 43, 0.25);
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.event-card__maps:hover {
  opacity: 0.92;
}

.event-card__maps:active {
  transform: scale(0.97);
}

.event-card__maps:focus-visible {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 3px;
}
</style>
