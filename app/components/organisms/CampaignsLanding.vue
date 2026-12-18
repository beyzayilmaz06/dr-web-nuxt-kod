<script setup>
// Organizma: "D&R Güncel Kampanyalar" sayfası (/kategori/kampanyalar).
// Kampanya kutuları sunucuda (server/utils/shop.js > getCampaigns) hazırlanır,
// sayfa store'dan alıp "tiles" prop'u ile bu bileşene verir.
import Breadcrumb from '@/components/molecules/Breadcrumb.vue'
import PromoBanner from '@/components/molecules/PromoBanner.vue'

defineProps({ tiles: { type: Array, required: true } }) // [{ title, subtitle, to, color, productImage }]
const crumbs = [{ label: 'Ana sayfa', to: '/' }, { label: 'Kampanyalar' }]
</script>

<template>
  <div class="camps">
    <Breadcrumb :items="crumbs" />
    <h1 class="camps__title">D&amp;R Güncel Kampanyalar</h1>
    <div class="camps__grid">
      <div v-for="t in tiles" :key="t.title" class="camps__item"><PromoBanner v-bind="t" size="sm" /></div>
    </div>
  </div>
</template>

<style scoped>
.camps { padding-bottom: 60px; }
.camps__title { margin: 0 0 20px; font-size: 24px; font-weight: 600; line-height: 36px; color: var(--color-text); }
.camps__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.camps__item { height: 191px; min-width: 0; overflow: hidden; border-radius: 8px; }
@media (max-width: 900px) { .camps__grid { grid-template-columns: 1fr; } }
</style>
