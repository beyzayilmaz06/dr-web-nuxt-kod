<script setup>
import { ref } from 'vue'
import BannerSlider from '@/components/organisms/BannerSlider.vue'
import DealOfTheDay from '@/components/organisms/DealOfTheDay.vue'
// Organizma: Ana sayfanın en üst bölümü. Gerçek sitede ekran genişliğinde bir arka plan görseli
// (yılbaşı hediye paketleri) üstünde: solda 744x290 slider, 20px boşluk, sağda 436x290 Günün Fırsatı.
const props = defineProps({
  slides: { type: Array, required: true },
  deals: { type: Array, required: true },
  background: { type: String, default: '' },     // tam genişlik arka plan görseli (yoksa düz)
  dealBackground: { type: String, default: '' }  // Günün Fırsatı kutusunun arka plan görseli
})
const bgOk = ref(!!props.background)
</script>

<template>
  <section class="hero-bg" :style="bgOk ? { backgroundImage: `url(${background})` } : null">
    <img v-if="background" :src="background" alt="" style="display:none" @error="bgOk = false" />
    <div class="hero">
      <div class="hero__slider"><BannerSlider :slides="slides" :height="290" :interval="6000" fade :pause-on-hover="false" /></div>
      <div class="hero__deal"><DealOfTheDay :products="deals" :background="dealBackground" /></div>
    </div>
  </section>
</template>

<style scoped>
/* Tam genişlik: container'ın dışına taşıp ekranın iki kenarına uzanır (330px = 20 + 290 + 20) */
.hero-bg {
  margin: 0 calc(50% - 50vw); padding: 20px calc(50vw - 50%);
  background-position: center; background-size: cover; background-repeat: no-repeat;
}
.hero { display: flex; gap: 20px; }
.hero__slider { flex: 0 0 744px; max-width: 62%; }
.hero__deal { flex: 1; min-width: 0; }
@media (max-width: 900px) {
  .hero { flex-direction: column; }
  .hero__slider { flex: none; max-width: none; }
}
</style>
