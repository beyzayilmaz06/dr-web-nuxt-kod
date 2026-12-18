<script setup lang="ts">
// Organizma: "Etkinlikler". Sarı zeminli banner'larda imza günü kartları (HTML ile çizilir).
import SectionHeader from '~/components/molecules/SectionHeader.vue'
import type { StoreEvent } from '#types'

defineProps<{ banners: { id: number; events: StoreEvent[] }[] }>()
</script>

<template>
  <section class="events">
    <SectionHeader title="Etkinlikler" link-text="Tüm Etkinlikler ›" to="/sayfa/magaza-etkinlikleri" />
    <div class="events__row">
      <RouterLink v-for="b in banners" :key="b.id" to="/sayfa/magaza-etkinlikleri" class="events__banner">
        <div v-for="e in b.events" :key="e.name" class="event">
          <span class="event__tag">İmza Günü</span>
          <span class="event__photo"></span>
          <span class="event__name">{{ e.name }}</span>
          <span class="event__info">{{ e.place }}<br />{{ e.date }}</span>
        </div>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.events { margin: 30px 0; }
.events__row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.events__banner {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;
  padding: 12px 40px; border-radius: 6px;
  background: linear-gradient(90deg, #ffe873, #fff6c4 30%, #fff6c4 70%, #ffe873);
}
.event { position: relative; display: flex; flex-direction: column; background: #fff; }
.event__tag { position: absolute; top: 0; right: 0; padding: 1px 4px; background: var(--color-accent); color: #fff; font-size: 7px; font-weight: 700; }
.event__photo { height: 58px; background: linear-gradient(135deg, #d9d9d9, #f2f2f2); }
.event__name { padding: 3px 4px; background: var(--color-primary); color: #fff; font-size: 9px; font-weight: 700; text-transform: uppercase; }
.event__info { padding: 3px 4px; font-size: 7px; line-height: 1.3; color: #000; }
@media (max-width: 768px) { .events__row { grid-template-columns: 1fr; } .events__banner { padding: 10px; } }
</style>
