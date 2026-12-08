<script setup lang="ts">
defineProps<{
  isPlaying: boolean
  /** Shifts upward via transform while the opening skip button occupies bottom-right. */
  elevated?: boolean
  /** Positions the control inside the desktop rail instead of the viewport. */
  contained?: boolean
}>()

defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button
    class="music-toggle"
    :class="{ 'is-playing': isPlaying, 'is-elevated': elevated, 'is-contained': contained }"
    type="button"
    :aria-label="isPlaying ? 'Matikan musik' : 'Nyalakan musik'"
    :aria-pressed="isPlaying"
    @click="$emit('toggle')"
  >
    <span class="music-toggle__eq" aria-hidden="true">
      <span class="eq-bar eq-bar--1"></span>
      <span class="eq-bar eq-bar--2"></span>
      <span class="eq-bar eq-bar--3"></span>
      <span class="eq-bar eq-bar--4"></span>
    </span>
  </button>
</template>

<style scoped>
.music-toggle {
  position: fixed;
  right: 1rem;
  bottom: 1.25rem;
  z-index: 50;
  min-width: 44px;
  min-height: 44px;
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

.music-toggle.is-contained {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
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

.music-toggle__eq {
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2.5px;
  height: 16px;
}

.eq-bar {
  display: block;
  width: 2.5px;
  height: 16px;
  border-radius: 999px;
  background: currentColor;
  transform-origin: bottom center;
  opacity: 0.45;
  transform: scaleY(0.28);
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.eq-bar--2 {
  transform: scaleY(0.42);
}

.eq-bar--3 {
  transform: scaleY(0.32);
}

.eq-bar--4 {
  transform: scaleY(0.24);
}

.music-toggle.is-playing .eq-bar {
  opacity: 1;
  animation: eq-bounce 0.9s ease-in-out infinite alternate;
}

.music-toggle.is-playing .eq-bar--1 {
  animation-duration: 0.82s;
  animation-delay: 0s;
}

.music-toggle.is-playing .eq-bar--2 {
  animation-duration: 0.64s;
  animation-delay: -0.25s;
}

.music-toggle.is-playing .eq-bar--3 {
  animation-duration: 0.74s;
  animation-delay: -0.48s;
}

.music-toggle.is-playing .eq-bar--4 {
  animation-duration: 0.9s;
  animation-delay: -0.15s;
}

@keyframes eq-bounce {
  0% {
    transform: scaleY(0.28);
  }
  100% {
    transform: scaleY(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .music-toggle.is-playing .eq-bar {
    animation: none;
    transform: scaleY(0.72);
  }

  .music-toggle.is-playing .eq-bar--2 {
    transform: scaleY(0.95);
  }

  .music-toggle.is-playing .eq-bar--3 {
    transform: scaleY(0.6);
  }

  .music-toggle.is-playing .eq-bar--4 {
    transform: scaleY(0.84);
  }
}
</style>
