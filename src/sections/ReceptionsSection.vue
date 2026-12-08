<script setup lang="ts">
import { ref } from 'vue'

import EventCard from '../components/EventCard.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
</script>

<template>
  <section ref="sectionRef" class="receptions-section" aria-label="Jadwal Resepsi Pernikahan">
    <div class="receptions-section__list">
      <EventCard
        v-for="(session, idx) in invitation.receptions"
        :key="`${session.label}-${idx}`"
        :schedule="session"
      />
    </div>
  </section>
</template>

<style scoped>
.receptions-section {
  width: 100%;
  padding: 1.25rem 1.25rem 2.5rem;
}

.receptions-section__list {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.25rem;
}
</style>
