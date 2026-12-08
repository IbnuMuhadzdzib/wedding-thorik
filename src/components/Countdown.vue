<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import type { Schedule } from '../data/invitation'
import { computeCountdownStage, type CountdownLabels } from '../utils/countdown'
import type { EventFilter } from '../utils/guest'

const props = withDefaults(
  defineProps<{
    akad: Schedule
    receptions: Schedule[]
    labels: CountdownLabels
    eventFilter?: EventFilter
  }>(),
  { eventFilter: 'both' },
)

const nowMs = ref(Date.now())
let timerId: number | null = null

function tick(): void {
  nowMs.value = Date.now()
}

function startTimer(): void {
  if (timerId !== null || document.hidden) return
  tick()
  timerId = window.setInterval(tick, 1000)
}

function stopTimer(): void {
  if (timerId !== null) {
    window.clearInterval(timerId)
    timerId = null
  }
}

function onVisibilityChange(): void {
  if (document.hidden) {
    stopTimer()
  } else {
    startTimer()
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

const stage = computed(() =>
  computeCountdownStage(nowMs.value, props.akad, props.receptions, props.labels, props.eventFilter),
)

const cells = computed(() => [
  { key: 'days', value: String(stage.value.days), label: 'Hari' },
  { key: 'hours', value: pad2(stage.value.hours), label: 'Jam' },
  { key: 'minutes', value: pad2(stage.value.minutes), label: 'Menit' },
  { key: 'seconds', value: pad2(stage.value.seconds), label: 'Detik' },
])

onMounted(() => {
  document.addEventListener('visibilitychange', onVisibilityChange)
  startTimer()
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
  stopTimer()
})
</script>

<template>
  <div class="countdown-wrap" role="timer" :aria-label="stage.label">
    <p class="countdown-stage" data-reveal="down" data-reveal-stagger="1">
      {{ stage.label }}
    </p>

    <div v-if="!stage.completed" class="countdown">
      <div
        v-for="(cell, idx) in cells"
        :key="cell.key"
        class="countdown__cell"
        data-reveal="scale"
        :data-reveal-stagger="idx"
      >
        <span class="countdown__num">{{ cell.value }}</span>
        <span class="countdown__label">{{ cell.label }}</span>
      </div>
    </div>

    <div v-else class="countdown-done" data-reveal="up" data-reveal-stagger="1">
      <p class="countdown-done__text">{{ stage.completedText }}</p>
    </div>
  </div>
</template>

<style scoped>
.countdown-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
}

.countdown-stage {
  margin: 0;
  padding: 0.28rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(250, 245, 237, 0.45);
  background: rgba(255, 255, 255, 0.1);
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-cream);
}

.countdown {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  width: 100%;
  max-width: 21.5rem;
}

.countdown__cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 0.35rem;
  border-radius: 0.65rem;
  background: var(--color-cream);
  color: var(--color-maroon);
  box-shadow: 0 6px 16px rgba(24, 6, 10, 0.24);
}

.countdown__num {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: clamp(1.55rem, 6.5cqw, 1.9rem);
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.countdown__label {
  margin-top: 0.2rem;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.6875rem;
  letter-spacing: 0.03em;
  color: var(--color-maroon-deep);
}

.countdown-done {
  width: 100%;
  max-width: 21.5rem;
  padding: 1.15rem 1.25rem;
  border-radius: 0.85rem;
  background: var(--color-cream);
  color: var(--color-maroon-deep);
  box-shadow: 0 6px 16px rgba(24, 6, 10, 0.24);
}

.countdown-done__text {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.6;
}
</style>
