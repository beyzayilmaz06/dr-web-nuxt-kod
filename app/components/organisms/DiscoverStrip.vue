<script setup>
import { ref } from 'vue'
import { smoothScrollBy } from '@/utils/smoothScroll'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Organizma: "Keşfet" şeridi. Ölçü: başlık 20px/600, her kutu 171px genişlik,
// 135x135 görsel (6px köşe), altında 14px kalın siyah yazı.
defineProps({
  title: { type: String, default: 'Keşfet' },
  items: { type: Array, required: true } // [{ id, label, image, color }]
})
const track = ref(null)
const scroll = (d) => smoothScrollBy(track.value, d * track.value.clientWidth)
</script>

<template>
  <section class="discover">
    <h2 class="discover__title">{{ title }}</h2>
    <div class="discover__wrap">
      <button class="discover__arrow discover__arrow--l" aria-label="Geri" @click="scroll(-1)"><BaseIcon name="chevron-left" :size="18" /></button>
      <div ref="track" class="discover__track">
        <RouterLink v-for="item in items" :key="item.id" :to="item.to || '/kategori/kampanyalar'" class="discover__item">
          <span class="discover__img" :style="{ background: item.color }">
            <img v-if="item.image" :src="item.image" :alt="item.label" />
            <span v-else class="discover__placeholder">{{ item.label }}</span>
          </span>
          <span class="discover__label">{{ item.label }}</span>
        </RouterLink>
      </div>
      <button class="discover__arrow discover__arrow--r" aria-label="İleri" @click="scroll(1)"><BaseIcon name="chevron-right" :size="18" /></button>
    </div>
  </section>
</template>

<style scoped>
.discover__title { margin: 13.4px 0 20px; font-size: 20px; font-weight: 600; line-height: 30px; }
.discover__wrap { position: relative; }
.discover__track { display: flex; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; }
.discover__track::-webkit-scrollbar { display: none; }
.discover__item { flex: 0 0 171px; display: flex; flex-direction: column; align-items: center; scroll-snap-align: start; }
.discover__img {
  width: 135px; height: 135px; border-radius: 6px; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.discover__img img { width: 100%; height: 100%; object-fit: cover; }
.discover__placeholder { padding: 10px; color: #fff; font-weight: 700; text-align: center; font-size: 14px; }
.discover__label { padding: 8px 5px; font-size: 14px; font-weight: 600; line-height: 20px; color: #000; text-align: center; }
.discover__arrow {
  position: absolute; top: 50px; z-index: 1;
  width: 32px; height: 32px; border: 1px solid #e7e7e7; border-radius: 50%;
  background: #fff; display: flex; align-items: center; justify-content: center;
}
.discover__arrow--l { left: -16px; }
.discover__arrow--r { right: -16px; }
@media (max-width: 600px) { .discover__item { flex-basis: 120px; } .discover__img { width: 100px; height: 100px; } .discover__arrow { display: none; } }
</style>
