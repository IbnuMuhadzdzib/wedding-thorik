<script setup lang="ts">
defineProps<{
  isPlaying: boolean
  /** Shifts upward via transform while the opening skip button occupies bottom-right. */
  elevated?: boolean
}>()

defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button
    class="music-toggle"
    :class="{ 'is-playing': isPlaying, 'is-elevated': elevated }"
    type="button"
    :aria-label="isPlaying ? 'Jeda musik latar' : 'Putar musik latar'"
    :aria-pressed="isPlaying"
    @click="$emit('toggle')"
  >
    <span class="music-toggle__icon" aria-hidden="true">
      <svg v-if="isPlaying" width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm10-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"
          fill="currentColor"
        />
        <path
          d="M9 17.5V6.5l10-2v11"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm10-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"
          fill="currentColor"
          opacity="0.55"
        />
        <path
          d="M9 17.5V6.5l10-2v11"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
          opacity="0.55"
        />
        <path
          d="M4 4l16 16"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
    </span>
  </button>
</template>

<style scoped>
.music-toggle {
  position: fixed;
  right: 1rem;
  bottom: 1.25rem;
  z-index: 50;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border-radius: 999px;
  border: 1.5px solid rgba(100, 31, 43, 0.3);
  background: rgba(250, 245, 237, 0.96);
  color: var(--color-maroon);
  box-shadow: 0 4px 14px rgba(33, 37, 41, 0.2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.music-toggle.is-elevated {
  transform: translate3d(0, -3.25rem, 0);
}

.music-toggle:hover {
  opacity: 0.92;
}

.music-toggle:active {
  transform: scale(0.94);
}

.music-toggle.is-elevated:active {
  transform: translate3d(0, -3.25rem, 0) scale(0.94);
}

.music-toggle:focus-visible {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 2px;
  box-shadow: 0 0 0 5px rgba(250, 245, 237, 0.85), 0 4px 14px rgba(33, 37, 41, 0.25);
}

.music-toggle__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.music-toggle.is-playing .music-toggle__icon {
  animation: music-sway 2.2s ease-in-out infinite;
}

@keyframes music-sway {
  0%,
  100% {
    transform: rotate(-7deg) scale(1);
  }
  50% {
    transform: rotate(7deg) scale(1.07);
  }
}

@media (prefers-reduced-motion: reduce) {
  .music-toggle.is-playing .music-toggle__icon {
    animation: none;
  }
}
</style>
