<script setup lang="ts">
import { ref } from 'vue'

import EventCard from '../components/EventCard.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)
</script>

<template>
  <section ref="sectionRef" class="event-section" aria-label="Jadwal Akad Nikah">
    <EventCard :schedule="invitation.akad" />
  </section>
</template>

<style scoped>
.event-section {
  width: 100%;
  padding: 2.5rem 1.25rem 1.25rem;
}
</style>
