<script setup>
// Organizma: Yuvarlak "hikaye" kısayolları (Troy İş Birliği, Popüler Ürünler...).
// Ölçü: 171px sütun, 110x110 yuvarlak görsel (5px boşluk, 1px #dbdbdb çerçeve), altında 14px/700 yazı.
defineProps({ items: { type: Array, required: true } }) // [[başlık, dosya, adres]]
</script>

<template>
  <section class="stories">
    <RouterLink v-for="[label, file, to] in items" :key="label" :to="to" class="story">
      <img :src="`/images/home/stories/${file}`" :alt="label" class="story__img" loading="lazy" />
      <span class="story__text">{{ label }}</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.stories { display: flex; justify-content: space-between; margin: 20px 0; overflow-x: auto; scrollbar-width: none; }
.story { flex: 0 0 171px; display: flex; flex-direction: column; align-items: center; }
.story__img { width: 110px; height: 110px; padding: 5px; border: 1px solid #dbdbdb; border-radius: 50%; object-fit: cover; transition: border-color .2s; }
.story:hover .story__img { border-color: var(--color-primary); }
.story__text { padding: 10px 10px 0; font-size: 14px; font-weight: 700; line-height: 21px; color: #000; text-align: center; }
@media (max-width: 768px) { .story { flex-basis: 110px; } .story__img { width: 80px; height: 80px; } .story__text { font-size: 12px; } }
</style>
