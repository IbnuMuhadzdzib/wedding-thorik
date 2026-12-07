<script setup lang="ts">
/**
 * DEV-only scrubber panel for the open sequence.
 * Presentational: it holds no timeline reference, the parent drives it.
 * Excluded from production builds (imported only when import.meta.env.DEV).
 */
defineProps<{
  duration: number
  time: number
  rate: number
}>()

defineEmits<{
  scrub: [number]
  rateChange: [number]
  replay: []
}>()

const RATES = [0.25, 0.5, 1, 2, 4]
</script>

<template>
  <div class="dev-panel">
    <strong class="dev-panel__title">OpenSequence · DEV</strong>

    <label class="dev-panel__row">
      <input
        type="range"
        min="0"
        :max="duration"
        step="0.05"
        :value="time"
        aria-label="Scrub timeline"
        @input="$emit('scrub', Number(($event.target as HTMLInputElement).value))"
      />
      <span class="dev-panel__value">{{ time.toFixed(2) }} / {{ duration.toFixed(2) }}s</span>
    </label>

    <label class="dev-panel__row">
      Speed
      <select
        :value="rate"
        aria-label="Playback speed"
        @change="$emit('rateChange', Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="r in RATES" :key="r" :value="r">{{ r }}x</option>
      </select>
    </label>

    <button class="dev-panel__button" type="button" @click="$emit('replay')">Replay</button>
  </div>
</template>

<style scoped>
.dev-panel {
  position: fixed;
  left: 0.5rem;
  bottom: 0.5rem;
  z-index: 95;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.5rem 0.6rem;
  max-width: 90vw;
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.7);
  color: #ffffff;
  font-family: var(--font-body);
  font-size: 0.7rem;
}

.dev-panel__title {
  letter-spacing: 0.06em;
  opacity: 0.85;
}

.dev-panel__row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.dev-panel__row input[type='range'] {
  width: 11rem;
}

.dev-panel__value {
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
}

.dev-panel__button {
  align-self: flex-start;
  padding: 0.25rem 0.7rem;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  background: transparent;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}
</style>
