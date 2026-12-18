<script setup>
// Organizma: 3 sütunlu kampanya görselleri (gerçek sitede 389x191, 2 sıra, 17px boşluk).
defineProps({ items: { type: Array, required: true } }) // [[başlık, dosya, adres]]
</script>

<template>
  <section class="tiles">
    <RouterLink v-for="[label, file, to] in items" :key="file" :to="to" class="tile" :title="label">
      <img :src="`/images/home/tiles/${file}`" :alt="label" loading="lazy" />
    </RouterLink>
  </section>
</template>

<style scoped>
.tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 17px; margin: 0 0 20px; }
.tile { display: block; aspect-ratio: 389 / 191; overflow: hidden; border-radius: 8px; background: #f3f6fa; }
.tile img { width: 100%; height: 100%; object-fit: cover; transition: transform .3s; }
.tile:hover img { transform: scale(1.03); }
@media (max-width: 768px) { .tiles { grid-template-columns: 1fr 1fr; gap: 10px; } }
</style>
