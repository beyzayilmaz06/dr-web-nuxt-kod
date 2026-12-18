<script setup lang="ts">
// Organizma: "Evine Güç Katan Markalar" bölümü (Sizin İçin Seçtiklerimiz'den hemen sonra).
// Ölçü (dr.com.tr): 1200x664, 16px köşe, 20px iç boşluk; iki eşit yarım (572px, arada 16px):
// solda kampanya alanı, sağda yuvarlak marka daireleri (125px) ve altında 3 ürün kartı.
// Daireler döngülü şerit: oklarla 300 ms'de birer kayar. Logolar yerine marka adı yazılır (telif kuralı).
import { ref, computed, nextTick } from 'vue'
import ProductCarousel from './ProductCarousel.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { HomeExtras, Product } from '#types'
import { colorFor } from '~/utils/color'

const props = withDefaults(defineProps<{ data: HomeExtras['brands']; products: Product[]; favoriteIds?: number[] }>(), { favoriteIds: () => [] })
defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product]; 'quick-view': [product: Product] }>()

const brands = computed(() => props.data.items.map(([name, , to]) => ({ name, to })))
// Döngü: liste 3 kez yan yana; ortadaki kopyadan başlanır, kenara gelince fark edilmeden ortaya atlanır
const STEP = 135 // 131px yuva + 4px boşluk
const LEAD = 98 // ilk yuvanın soldan ne kadarı kesik
const loop = computed(() => [...brands.value, ...brands.value, ...brands.value])
const pos = ref(props.data.items.length)
const animate = ref(true)
const trackStyle = computed(() => ({
  transform: `translateX(${-(pos.value * STEP) - LEAD}px)`,
  transition: animate.value ? 'transform .3s ease' : 'none'
}))
const scroll = (d: number) => { animate.value = true; pos.value += d }
const onEnd = async () => {
  const n = brands.value.length
  if (pos.value < n || pos.value >= 2 * n) {
    animate.value = false
    pos.value = pos.value < n ? pos.value + n : pos.value - n
    await nextTick()
    requestAnimationFrame(() => { animate.value = true })
  }
}
</script>

<template>
  <section class="brands brands--fallback">
    <RouterLink :to="data.to" class="brands__banner" :aria-label="data.title">
      <span class="brands__title">{{ data.title }}</span>
    </RouterLink>
    <div class="brands__content">
      <div class="brands__logos">
        <button class="brands__nav brands__nav--l" aria-label="Önceki markalar" @click="scroll(-1)"><BaseIcon name="chevron-left" :size="20" /></button>
        <div class="brands__viewport">
          <div class="brands__track" :style="trackStyle" @transitionend.self="onEnd">
            <div v-for="(b, i) in loop" :key="i" class="brands__slot">
              <RouterLink :to="b.to" class="brands__logo" :title="b.name">
                <span class="brands__name" :style="{ color: colorFor(b.name) }">{{ b.name }}</span>
              </RouterLink>
            </div>
          </div>
        </div>
        <button class="brands__nav brands__nav--r" aria-label="Sonraki markalar" @click="scroll(1)"><BaseIcon name="chevron-right" :size="20" /></button>
      </div>
      <ProductCarousel class="brands__products" :per-view="3" :products="products" :favorite-ids="favoriteIds" @add-to-cart="$emit('add-to-cart', $event)" @toggle-favorite="$emit('toggle-favorite', $event)" @quick-view="$emit('quick-view', $event)" />
    </div>
  </section>
</template>

<style scoped>
.brands {
  display: flex; gap: 16px; margin: 30px 0 20px; padding: 20px;
  border-radius: 16px; background-size: cover; background-position: center; background-color: #b5121b;
}
.brands--fallback { background: radial-gradient(circle at 20% 20%, #d7262f, #9e0f17 70%); }
.brands__banner { flex: 0 0 572px; min-height: 624px; border-radius: 16px; display: flex; align-items: flex-start; justify-content: center; padding-top: 110px; }
.brands__title { max-width: 360px; text-align: center; font-size: 52px; font-weight: 800; line-height: 1.15; color: #f4d27a; text-shadow: 0 2px 8px rgba(0, 0, 0, .35); }
.brands__content { flex: 0 0 572px; min-width: 0; }
.brands__logos { position: relative; height: 125px; margin-bottom: 20px; }
.brands__viewport { height: 100%; overflow: hidden; }
.brands__track { display: flex; gap: 4px; height: 100%; }
.brands__slot { flex: 0 0 131px; display: flex; align-items: center; justify-content: center; }
.brands__logo {
  display: flex; align-items: center; justify-content: center; overflow: hidden;
  width: 125px; height: 125px; border: 3.6px solid #fff; border-radius: 50%; background: #fff;
}
.brands__name { padding: 0 10px; font-size: 15px; font-weight: 800; line-height: 1.15; text-align: center; overflow-wrap: anywhere; }
.brands__nav {
  position: absolute; top: 40px; z-index: 2; width: 44px; height: 44px; border: none; border-radius: 50%;
  background: #fff; color: #4a4a4a; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 16px rgba(0, 0, 0, .1);
}
.brands__nav--l { left: -20px; }
.brands__nav--r { right: -20px; }
.brands__products { margin: 0; }
@media (max-width: 1240px) {
  .brands__banner { flex: 0 0 45%; }
  .brands__content { flex: 1; }
}
@media (max-width: 900px) {
  .brands { flex-direction: column; }
  .brands__banner { flex: none; min-height: 160px; padding-top: 30px; }
  .brands__title { font-size: 30px; }
}
</style>
