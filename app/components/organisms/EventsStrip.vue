<script setup>
import { reactive } from 'vue'
import SectionHeader from '@/components/molecules/SectionHeader.vue'

// Organizma: "Etkinlikler". Sarı zeminli banner'larda imza günü kartları.
// Gerçek sitede bunlar hazır görsel; burada HTML ile kuruyoruz.
defineProps({
  banners: { type: Array, required: true } // [{ id, events: [{ name, place, date }] }]
})
// Gerçek sitedeki hazır görsel: public/images/home/etkinlik.webp (592x124).
// Dosya yoksa (yüklenemezse) aşağıdaki HTML kartlar gösterilir.
const EVENT_IMG = '/images/home/etkinlik.webp'
const imgOk = reactive({})
</script>

<template>
  <section class="events">
    <SectionHeader title="Etkinlikler" link-text="Tüm Etkinlikler ›" to="/sayfa/magaza-etkinlikleri" />
    <div class="events__row">
      <RouterLink v-for="b in banners" :key="b.id" to="/sayfa/magaza-etkinlikleri" class="events__banner">
        <img v-if="imgOk[b.id] !== false" :src="b.image || EVENT_IMG" alt="Mağaza Etkinlikleri"
          class="events__img" @error="imgOk[b.id] = false" />
        <template v-if="imgOk[b.id] === false">
        <div v-for="e in b.events" :key="e.name" class="event">
          <span class="event__tag">İmza Günü</span>
          <span class="event__photo"></span>
          <span class="event__name">{{ e.name }}</span>
          <span class="event__info">{{ e.place }}<br />{{ e.date }}</span>
        </div>
        </template>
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
.events__banner:has(.events__img) { display: block; padding: 0; background: none; border-radius: 0; height: 124px; }
.events__img { display: block; width: 100%; height: 124px; object-fit: cover; }
.event { position: relative; display: flex; flex-direction: column; background: #fff; }
.event__tag { position: absolute; top: 0; right: 0; padding: 1px 4px; background: var(--color-accent); color: #fff; font-size: 7px; font-weight: 700; }
.event__photo { height: 58px; background: linear-gradient(135deg, #d9d9d9, #f2f2f2); }
.event__name { padding: 3px 4px; background: var(--color-primary); color: #fff; font-size: 9px; font-weight: 700; text-transform: uppercase; }
.event__info { padding: 3px 4px; font-size: 7px; line-height: 1.3; color: #000; }
@media (max-width: 768px) { .events__row { grid-template-columns: 1fr; } .events__banner { padding: 10px; } }
</style>
