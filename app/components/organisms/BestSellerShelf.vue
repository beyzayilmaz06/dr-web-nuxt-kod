<script setup>
import { ref, computed } from 'vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Organizma: "Haftanın En Çok Satan Kitapları" (dr.com.tr 1440px ölçüleri).
// Kütüphane arka planlı 1200x479 kutu (16px köşe, iç boşluk 20px 15px 30px).
// Kitaplar 3B "coverflow" düzeninde: seçili kitap solda tam boyda (236x353, 14px beyaz çerçeve),
// sağındakiler her adımda 161px derine iterek küçülür (perspektif 1200px).
// Oklara basınca seçili kitap 300 ms'de bir sonrakine geçer; geçilenler sol tarafa dizilir.
// Bir kitaba tıklayınca seçili değilse önce o kitap öne gelir, seçiliyse ürün sayfası açılır.
const props = defineProps({
  books: { type: Array, required: true },
  background: { type: String, default: '/images/home/cok-satanlar-bg.webp' }
})
const SLIDE_W = 236   // kart genişliği (aralarında boşluk yok)
const DEPTH = 161     // her adımda derinlik (depth 140 x modifier 1.15)
const ORIGIN_X = 214  // seçili kartın ortası, kutunun solundan (gerçek sitede 341-127)

const active = ref(0)
const n = computed(() => props.books.length)
const go = (d) => {
  let i = active.value + d
  if (i >= n.value) i = 0           // sona gelince başa
  if (i < 0) i = n.value - 1        // baştan geri basınca sona
  active.value = i
}
const slideStyle = (i) => {
  const d = i - active.value
  return {
    left: `${ORIGIN_X - SLIDE_W / 2 + d * SLIDE_W}px`,
    transform: `translate3d(0, 0, ${-DEPTH * Math.abs(d)}px)`,
    zIndex: 100 - Math.abs(d),
    visibility: d < -4 ? 'hidden' : 'visible'
  }
}
const onBook = (i, e) => { if (i !== active.value) { e.preventDefault(); active.value = i } }

// Arka plan görseli yoksa ahşap tonlu yedek zemin
const bgOk = ref(true)
</script>

<template>
  <section class="shelf" :class="{ 'shelf--fallback': !bgOk }" :style="bgOk ? { backgroundImage: `url(${background})` } : null">
    <img :src="background" alt="" style="display:none" @error="bgOk = false" />
    <div class="shelf__head">
      <h2 class="shelf__title">Haftanın En Çok Satan Kitapları</h2>
      <RouterLink to="/kategori/kitap/cok-satanlar" class="shelf__all">Tümünü Göster <BaseIcon name="chevron-right" :size="14" /></RouterLink>
    </div>
    <div class="shelf__wrap">
      <div class="shelf__stage" :style="{ perspectiveOrigin: `${ORIGIN_X}px 191.5px` }">
        <RouterLink v-for="(b, i) in books" :key="b.id" :to="`/urun/${b.id}`" class="shelf__book"
          :class="{ 'is-active': i === active }" :style="slideStyle(i)" :title="b.title" @click="onBook(i, $event)">
          <img :src="b.image" :alt="b.title" loading="lazy" />
        </RouterLink>
      </div>
    </div>
    <button class="shelf__arrow shelf__arrow--l" aria-label="Önceki" @click="go(-1)"><BaseIcon name="chevron-left" :size="20" /></button>
    <button class="shelf__arrow shelf__arrow--r" aria-label="Sonraki" @click="go(1)"><BaseIcon name="chevron-right" :size="20" /></button>
  </section>
</template>

<style scoped>
.shelf {
  position: relative; height: 479px; margin: 0 0 20px; padding: 20px 15px 30px;
  border-radius: 16px; background-size: cover; background-position: center;
}
.shelf--fallback {
  background:
    linear-gradient(180deg, rgba(40, 22, 10, .55), rgba(40, 22, 10, .2) 60%, #7a4a26 82%, #5c3518 100%),
    repeating-linear-gradient(90deg, #6b4a32 0 38px, #7d5a40 38px 70px, #5e3f2a 70px 96px);
}
.shelf__head { display: flex; justify-content: space-between; align-items: center; height: 26px; padding: 0 10px; }
.shelf__title { margin: 0; font-size: 22px; font-weight: 700; line-height: 26px; color: #fff; }
.shelf__all { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 600; color: #fff; }
/* 1170x383 alan, taşan kitaplar kesilir */
.shelf__wrap { position: relative; height: 383px; margin-top: 20px; overflow: hidden; }
.shelf__stage { position: absolute; inset: 0; perspective: 1200px; }
.shelf__book {
  position: absolute; top: 15px; width: 236px; height: 353px;
  border: 14px solid #fff; border-radius: 16px; background: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, .2);
  transition: transform .3s ease, left .3s ease;
}
.shelf__book img { display: block; width: 100%; height: 100%; object-fit: cover; }
.shelf__arrow {
  position: absolute; top: 240px; z-index: 200;
  width: 44px; height: 44px; border: none; border-radius: 50%;
  background: #fff; color: #4a4a4a; box-shadow: 0 0 16px rgba(0, 0, 0, .1);
  display: flex; align-items: center; justify-content: center;
}
.shelf__arrow--l { left: -25px; }
.shelf__arrow--r { right: -25px; }
@media (max-width: 768px) {
  .shelf { height: 380px; }
  .shelf__wrap { height: 300px; }
  .shelf__book { width: 170px; height: 255px; border-width: 10px; }
  .shelf__arrow--l { left: 5px; } .shelf__arrow--r { right: 5px; }
}
</style>
