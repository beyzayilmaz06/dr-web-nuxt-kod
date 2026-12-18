<script setup>
// Organizma: Yan yana 3 kampanya banner'ı (gerçek sitede görsel; şimdilik yer tutucu).
defineProps({
  promos: { type: Array, required: true } // [{ id, title, color, dark }]
})
</script>

<template>
  <section class="promos">
    <RouterLink v-for="p in promos" :key="p.id" :to="p.to || '/kategori/kampanyalar'" class="promos__item" :style="{ background: p.dark }">
      <span class="promos__label" :style="{ background: p.color }">{{ p.title }}</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.promos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 30px 0; }
.promos__item { height: 180px; border-radius: 6px; overflow: hidden; display: flex; }
.promos__label {
  width: 45%; display: flex; align-items: center; padding: 16px;
  color: #fff; font-size: 18px; font-weight: 800; line-height: 1.25;
}
@media (max-width: 768px) { .promos { grid-template-columns: 1fr; } .promos__item { height: 120px; } }
</style>
