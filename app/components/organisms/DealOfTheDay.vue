<script setup>
import { ref } from 'vue'
import DealCard from '@/components/molecules/DealCard.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Organizma: Ana banner'ın sağındaki kırmızı "GÜNÜN FIRSATI" kutusu.
// Oklarla ürünler arasında geçilir.
const props = defineProps({
  products: { type: Array, required: true },
  background: { type: String, default: '' } // gerçek sitedeki yılbaşı arka plan görseli (varsa)
})
const bgOk = ref(!!props.background)
const i = ref(0)
const go = (d) => { i.value = (i.value + d + props.products.length) % props.products.length }
</script>

<template>
  <section class="dotd" :class="{ 'dotd--img': bgOk }" :style="bgOk ? { backgroundImage: `url(${background})` } : null">
    <img v-if="background" :src="background" alt="" style="display:none" @error="bgOk = false" />
    <h2 v-if="!bgOk" class="dotd__title"><span class="dotd__w1">GÜNÜN</span> <span class="dotd__w2">FIRSATI</span></h2>
    <div class="dotd__body">
      <button class="dotd__arrow dotd__arrow--l" aria-label="Önceki" @click="go(-1)"><BaseIcon name="chevron-left" :size="18" /></button>
      <!-- Tüm ürünler yan yana; oka basınca şerit kayar -->
      <div class="dotd__viewport">
        <div class="dotd__track" :style="{ transform: `translateX(-${i * 100}%)` }">
          <div v-for="p in products" :key="p.id" class="dotd__slide"><DealCard :product="p" /></div>
        </div>
      </div>
      <button class="dotd__arrow dotd__arrow--r" aria-label="Sonraki" @click="go(1)"><BaseIcon name="chevron-right" :size="18" /></button>
    </div>
  </section>
</template>

<style scoped>
.dotd {
  display: flex; flex-direction: column;
  height: 290px; padding: 12px 14px 14px;
  background: linear-gradient(135deg, #c4000f 0%, #e20714 60%, #ff3b3b 100%);
  border-radius: 6px;
}
.dotd--img { background-size: cover; background-position: center; padding-top: 70px; }
.dotd__title { margin: 0 0 10px; text-align: center; font-size: 28px; font-weight: 900; font-style: italic; letter-spacing: 1px; }
.dotd__w1 { color: #fff; background: var(--color-primary); padding: 0 8px; border-radius: 4px; }
.dotd__w2 { color: #ffd400; }
.dotd__body { position: relative; flex: 1; min-height: 0; }
.dotd__viewport { height: 100%; overflow: hidden; border-radius: 6px; }
.dotd__track { display: flex; height: 100%; transition: transform .5s ease; }
.dotd__slide { flex: 0 0 100%; height: 100%; }
.dotd__arrow {
  position: absolute; top: 50%; transform: translateY(-50%); z-index: 1;
  width: 30px; height: 30px; border: none; border-radius: 50%;
  background: #fff; color: var(--color-text); box-shadow: 0 1px 4px rgba(0,0,0,.2);
  display: flex; align-items: center; justify-content: center;
}
.dotd__arrow--l { left: -8px; }
.dotd__arrow--r { right: -8px; }
</style>
