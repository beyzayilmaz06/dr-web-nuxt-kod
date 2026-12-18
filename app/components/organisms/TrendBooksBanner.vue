<script setup lang="ts">
// Organizma: "Yeni Çıkan Trend Kitaplar" lacivert bandı.
// Ölçü: 1200x273, #092c57 zemin, 16px köşe, iç boşluk 20px 40px 0.
// 5 kitap birden 600 ms'de kayar; 5 sn'de bir kendiliğinden ilerler, fare üstündeyken durur.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { smoothScrollBy } from '~/utils/smoothScroll'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ProductImage from '~/components/atoms/ProductImage.vue'
import type { Product } from '#types'

defineProps<{ books: Product[] }>()
const track = ref<HTMLElement | null>(null)
const move = (d: number) => {
  const c = track.value?.children
  const a = c?.[0] as HTMLElement | undefined
  const b = c?.[1] as HTMLElement | undefined
  const step = a && b ? b.offsetLeft - a.offsetLeft : 140 // kitap + boşluk
  smoothScrollBy(track.value, d * step * 5, 600)
}
let timer: ReturnType<typeof setInterval> | undefined
const hovering = ref(false)
const startAuto = () => { clearInterval(timer); timer = setInterval(() => { if (!hovering.value && !document.hidden) move(1) }, 5000) }
const scroll = (d: number) => { move(d); startAuto() }
onMounted(startAuto)
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="trend">
    <div class="trend__text">
      <h2 class="trend__title">Yeni Çıkan Trend Kitaplar</h2>
      <p class="trend__desc">Kitap dünyasının en yeni ve en çok konuşulan eserlerini keşfedin.</p>
      <RouterLink to="/kategori/kitap/yeni-cikanlar" class="trend__btn">Şimdi Keşfet <BaseIcon name="chevron-right" :size="14" /></RouterLink>
    </div>

    <div class="trend__shelf" @mouseenter="hovering = true" @mouseleave="hovering = false">
      <button class="trend__arrow trend__arrow--l" aria-label="Geri" @click="scroll(-1)"><BaseIcon name="chevron-left" :size="18" /></button>
      <div ref="track" class="trend__books">
        <RouterLink v-for="b in books" :key="b.id" :to="`/urun/${b.id}`" class="trend__book">
          <ProductImage :product="b" :width="120" />
        </RouterLink>
      </div>
      <button class="trend__arrow trend__arrow--r" aria-label="İleri" @click="scroll(1)"><BaseIcon name="chevron-right" :size="18" /></button>
      <div class="trend__board"></div>
    </div>
  </section>
</template>

<style scoped>
.trend {
  display: flex; align-items: stretch; gap: 30px;
  height: 273px; margin: 30px 0;
  padding: 20px 40px 0;
  background: #092c57 radial-gradient(circle at 75% 30%, #133e73 0, transparent 60%);
  border-radius: 16px; overflow: hidden;
}
.trend__text { flex: 0 0 320px; display: flex; flex-direction: column; justify-content: center; padding-bottom: 20px; }
.trend__title { white-space: nowrap; margin: 0 0 6px; font-size: 26px; font-weight: 700; line-height: 31px; color: #fff; }
.trend__desc { margin: 0 0 20px; font-size: 14px; line-height: 19.5px; color: #fff; max-width: 280px; }
.trend__btn {
  display: inline-flex; align-items: center; gap: 6px; align-self: flex-start;
  padding: 10px 20px; border-radius: 4px;
  background: var(--color-accent); color: #fff;
  font-size: 14px; font-weight: 600; line-height: 21px;
}
.trend__shelf { position: relative; flex: 1; min-width: 0; display: flex; align-items: flex-end; }
.trend__books { display: flex; gap: 14px; overflow-x: auto; scrollbar-width: none; padding: 0 10px 16px; position: relative; z-index: 1; }
.trend__books::-webkit-scrollbar { display: none; }
.trend__book { flex: 0 0 120px; }
.trend__book :deep(.pimg) { width: 120px !important; height: 170px !important; box-shadow: 0 6px 14px rgba(0,0,0,.35); }
.trend__board { position: absolute; left: 0; right: 0; bottom: 0; height: 18px; background: linear-gradient(#f2f2f2, #cfcfcf); border-radius: 2px; }
.trend__arrow {
  position: absolute; top: 45%; z-index: 2;
  width: 36px; height: 36px; border: none; border-radius: 50%;
  background: #fff; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 6px rgba(0,0,0,.25);
}
.trend__arrow--l { left: -6px; }
.trend__arrow--r { right: -6px; }
@media (max-width: 768px) {
  .trend { flex-direction: column; height: auto; padding: 20px; gap: 16px; }
  .trend__text { flex: none; }
  .trend__shelf { height: 200px; }
}
</style>
