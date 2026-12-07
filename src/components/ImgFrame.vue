<script setup lang="ts">
/**
 * Image slot with a fixed aspect ratio.
 * When `src` is empty it renders a labelled placeholder (no binary asset needed),
 * so layout/ratios can be verified before real assets exist.
 */
withDefaults(
  defineProps<{
    src?: string
    alt?: string
    /** CSS aspect-ratio value, e.g. "3 / 4" */
    ratio?: string
    label?: string
    rounded?: boolean
  }>(),
  {
    src: '',
    alt: '',
    ratio: '3 / 4',
    label: '',
    rounded: false,
  },
)
</script>

<template>
  <figure
    class="img-frame"
    :class="{ 'img-frame--rounded': rounded }"
    :style="{ aspectRatio: ratio }"
  >
    <img
      v-if="src"
      class="img-frame__img"
      :src="src"
      :alt="alt"
      loading="lazy"
      decoding="async"
    />
    <div
      v-else
      class="img-frame__placeholder"
      role="img"
      :aria-label="label || alt || 'placeholder image'"
    >
      <span class="img-frame__label">{{ label || alt || 'Image' }}</span>
      <span class="img-frame__ratio">{{ ratio }}</span>
    </div>
  </figure>
</template>

<style scoped>
.img-frame {
  position: relative;
  display: block;
  width: 100%;
  margin: 0;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
}

.img-frame--rounded {
  border-radius: 0.75rem;
}

.img-frame__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-frame__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.75rem;
  text-align: center;
  border: 1px dashed rgba(255, 255, 255, 0.45);
  background: rgba(0, 0, 0, 0.12);
}

.img-frame__label {
  font-family: var(--font-body);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.85;
}

.img-frame__ratio {
  font-family: var(--font-body);
  font-size: 0.6875rem;
  opacity: 0.6;
}
</style>
