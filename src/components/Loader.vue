<script setup lang="ts">
// Minimal branded loader. No white flash: the surface keeps the maroon ground.
withDefaults(defineProps<{ contained?: boolean }>(), { contained: false })
</script>

<template>
  <div
    class="loader"
    :class="{ 'loader--contained': contained }"
    role="status"
    aria-live="polite"
    aria-label="Memuat undangan"
  >
    <div class="loader__mark" aria-hidden="true"></div>
    <p class="loader__text">Memuat undangan&hellip;</p>
    <span class="loader__bar" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.loader {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  background-color: var(--color-maroon);
  color: var(--color-on-dark);
}

.loader--contained {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100dvh;
}

.loader__mark {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: var(--color-blush);
  animation: loader-spin 0.9s linear infinite;
}

.loader__text {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.8;
}

.loader__bar {
  position: relative;
  width: 7.5rem;
  height: 2px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.18);
}

.loader__bar::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-blush);
  transform-origin: left center;
  animation: loader-sweep 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes loader-spin {
  to {
    transform: rotate(1turn);
  }
}

@keyframes loader-sweep {
  0% {
    transform: scaleX(0);
  }
  50% {
    transform: scaleX(1);
  }
  100% {
    transform: scaleX(0);
    transform-origin: right center;
  }
}
</style>
