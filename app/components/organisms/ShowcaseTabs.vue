<script setup>
import { ref, computed } from 'vue'
import ProductCarousel from '@/components/organisms/ProductCarousel.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Organizma: "Vitrin Ürünleri" sekmeli bölüm.
// Ölçü: #f5f6f2 zemin, 1px #eaeaea çerçeve, 20px köşe, iç boşluk 30px 8px 0.
// Başlık 24px/600 ortalı; sekmeler 18px, 48px yükseklik, 45px yuvarlak; seçili sekme lacivert.
const props = defineProps({
  tabs: { type: Array, required: true },
  itemsByTab: { type: Object, required: true }
})
defineEmits(['add-to-cart'])

const active = ref(props.tabs[0])
const items = computed(() => props.itemsByTab[active.value] || [])
</script>

<template>
  <section class="showcase">
    <div class="showcase__head">
      <span class="showcase__title">Vitrin Ürünleri</span>
      <RouterLink to="/kategori/kitap" class="showcase__all">Tümünü Göster <BaseIcon name="chevron-right" :size="14" /></RouterLink>
    </div>

    <div class="showcase__tabs" role="tablist">
      <button
        v-for="t in tabs"
        :key="t"
        class="showcase__tab"
        :class="{ 'is-active': t === active }"
        role="tab"
        @click="active = t"
      >{{ t }}</button>
    </div>

    <!-- :key ile sekme değişince karusel baştan başlar -->
    <ProductCarousel :key="active" :products="items" :autoplay="8000" :speed="1000" @add-to-cart="$emit('add-to-cart', $event)" />
  </section>
</template>

<style scoped>
.showcase {
  margin: 30px -8px; padding: 30px 8px 0;
  background: #f5f6f2; border: 1px solid #eaeaea; border-radius: 20px;
}
.showcase__head { position: relative; display: flex; justify-content: center; align-items: center; }
.showcase__title { font-size: 24px; font-weight: 600; line-height: 36px; color: #000; }
.showcase__all {
  position: absolute; right: 26px;
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 14px; border-radius: 20px; background: #fff;
  font-size: 15px; font-weight: 700; color: #000;
}
.showcase__tabs { display: flex; justify-content: center; margin: 20px auto 0; padding: 4px; background: #fff; border-radius: 45px; width: fit-content; max-width: 100%; overflow-x: auto; }
.showcase__tab {
  height: 48px; padding: 0 20px;
  border: none; border-radius: 45px; background: transparent;
  font-size: 18px; font-weight: 400; color: #000; white-space: nowrap;
}
.showcase__tab.is-active { background: var(--color-primary); color: #fff; }
.showcase :deep(.carousel) { margin: 20px 18px 10px; }
@media (max-width: 768px) { .showcase__all { display: none; } .showcase__tabs { justify-content: flex-start; } .showcase__tab { font-size: 15px; height: 40px; } }
</style>
