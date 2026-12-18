<script setup lang="ts">
// Organizma: Yuvarlak "hikaye" kısayolları (Troy İş Birliği, Popüler Ürünler...).
// Ölçü: 171px sütun, 110x110 yuvarlak (5px boşluk, 1px #dbdbdb çerçeve), altında 14px/700 yazı.
// Görseller yerine renkli daire + baş harfler.
import type { RouteTarget } from '#types'
import { colorFor } from '~/utils/color'

defineProps<{ items: [string, string, RouteTarget][] }>()
const initials = (label: string) => label.split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join('').toLocaleUpperCase('tr')
</script>

<template>
  <section class="stories">
    <RouterLink v-for="[label, , to] in items" :key="label" :to="to" class="story">
      <span class="story__img" :style="{ '--c': colorFor(label) }" aria-hidden="true"><span>{{ initials(label) }}</span></span>
      <span class="story__text">{{ label }}</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.stories { display: flex; justify-content: space-between; margin: 20px 0; overflow-x: auto; scrollbar-width: none; }
.story { flex: 0 0 171px; display: flex; flex-direction: column; align-items: center; }
.story__img { width: 110px; height: 110px; padding: 5px; border: 1px solid #dbdbdb; border-radius: 50%; transition: border-color .2s; }
.story__img span { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; border-radius: 50%; background: var(--c); color: #fff; font-size: 28px; font-weight: 800; }
.story:hover .story__img { border-color: var(--color-primary); }
.story__text { padding: 10px 10px 0; font-size: 14px; font-weight: 700; line-height: 21px; color: #000; text-align: center; }
@media (max-width: 768px) { .story { flex-basis: 110px; } .story__img { width: 80px; height: 80px; } .story__text { font-size: 12px; } }
</style>
