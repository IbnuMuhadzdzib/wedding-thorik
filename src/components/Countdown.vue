<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  targetIso: string
}>()

interface Remaining {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function computeRemaining(iso: string): Remaining {
  const targetMs = new Date(iso).getTime()
  const diff = Math.max(0, targetMs - Date.now())
  const totalSeconds = Math.floor(diff / 1000)

  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds }
}

const remaining = ref<Remaining>(computeRemaining(props.targetIso))
let timerId: number | null = null

function tick(): void {
  remaining.value = computeRemaining(props.targetIso)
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

const cells = computed(() => [
  { key: 'days', value: String(remaining.value.days), label: 'Hari' },
  { key: 'hours', value: pad2(remaining.value.hours), label: 'Jam' },
  { key: 'minutes', value: pad2(remaining.value.minutes), label: 'Menit' },
  { key: 'seconds', value: pad2(remaining.value.seconds), label: 'Detik' },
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
  <div class="countdown" role="timer" aria-label="Hitung mundur menuju hari pernikahan">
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
</template>

<style scoped>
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
  font-size: clamp(1.55rem, 6.5vw, 1.9rem);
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
</style>
