<script setup>
// Organizma: Kampanya kutuları (ör. "Kitaplarda 3 Al 2 Öde").
// İlk kutu büyük, diğerleri yanında küçük görünür.
defineProps({
  campaigns: { type: Array, required: true }
  // [{ id, title, subtitle, image, color }]
})
</script>

<template>
  <section class="campaigns">
    <RouterLink
      v-for="c in campaigns"
      :key="c.id"
      :to="c.to || '/kategori/kampanyalar'"
      class="campaigns__item"
      :style="{
        backgroundColor: c.color || 'var(--color-dark)',
        backgroundImage: c.image ? `url(${c.image})` : 'none'
      }"
    >
      <span class="campaigns__title">{{ c.title }}</span>
      <span v-if="c.subtitle" class="campaigns__subtitle">{{ c.subtitle }}</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.campaigns {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  grid-auto-rows: 160px;
  gap: var(--space-4);
  margin: 40px 0;
}
.campaigns__item {
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: var(--space-5);
  border-radius: var(--radius);
  background-size: cover; background-position: center;
  color: #fff;
  transition: transform 0.2s;
}
.campaigns__item:hover { transform: translateY(-3px); }
.campaigns__item:first-child { grid-row: span 2; } /* büyük kutu */
.campaigns__title { font-size: var(--font-size-xl); font-weight: 800; }
.campaigns__subtitle { font-size: var(--font-size-sm); opacity: 0.9; }

@media (max-width: 768px) {
  .campaigns { grid-template-columns: 1fr 1fr; grid-auto-rows: 120px; }
  .campaigns__item:first-child { grid-column: span 2; grid-row: span 1; }
  /* Mobilde çizim küçülüp sağ üstte kalsın, yazının üstüne binmesin */
  .campaigns__item { background-size: 55% auto; background-position: right top; background-repeat: no-repeat; }
  .campaigns__item:first-child { background-size: 40% auto; }
}
</style>
