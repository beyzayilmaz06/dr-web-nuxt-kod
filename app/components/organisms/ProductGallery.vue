<script setup lang="ts">
// Organizma: Ürün detay galerisi. Büyük görsel + küçük resimler; küçük resme tıklayınca büyük değişir.
// Telif kuralı gereği gerçek fotoğraf yok: her "açı" aynı çizilmiş kapağın farklı tonudur.
import { ref } from 'vue'
import type { ProductSummary } from '#types'
import ProductImage from '~/components/atoms/ProductImage.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(defineProps<{ product: ProductSummary; count?: number }>(), { count: 4 })
const active = ref(0)
const go = (step: number) => { active.value = (active.value + step + props.count) % props.count }
</script>

<template>
  <div class="gallery">
    <div class="gallery__thumbs" role="tablist" aria-label="Ürün görselleri">
      <button
        v-for="i in count" :key="i" type="button" role="tab" class="gallery__thumb"
        :class="{ 'is-active': active === i - 1 }" :aria-selected="active === i - 1" :aria-label="`Görsel ${i}`"
        @click="active = i - 1"
      >
        <ProductImage :product="product" :width="56" :tone="i - 1" />
      </button>
    </div>
    <div class="gallery__main">
      <button type="button" class="gallery__arrow gallery__arrow--prev" aria-label="Önceki görsel" @click="go(-1)"><BaseIcon name="chevron-left" /></button>
      <ProductImage :product="product" :width="300" :tone="active" />
      <button type="button" class="gallery__arrow gallery__arrow--next" aria-label="Sonraki görsel" @click="go(1)"><BaseIcon name="chevron-right" /></button>
    </div>
  </div>
</template>

<style scoped>
.gallery { display: flex; gap: 16px; }
.gallery__thumbs { display: flex; flex-direction: column; gap: 10px; }
.gallery__thumb { display: flex; align-items: center; justify-content: center; width: 72px; height: 90px; padding: 4px; border: 1px solid #e6eaef; border-radius: 8px; background: #fff; cursor: pointer; }
.gallery__thumb.is-active { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }
.gallery__main { position: relative; flex: 1; display: flex; align-items: center; justify-content: center; min-height: 440px; border-radius: 12px; background: #f9f9fa; }
.gallery__arrow { position: absolute; top: 50%; transform: translateY(-50%); display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border: none; border-radius: 50%; background: #fff; box-shadow: 0 2px 8px rgb(0 0 0 / 0.12); color: var(--color-primary); cursor: pointer; }
.gallery__arrow--prev { left: 12px; }
.gallery__arrow--next { right: 12px; }
@media (max-width: 768px) {
  .gallery { flex-direction: column-reverse; }
  .gallery__thumbs { flex-direction: row; overflow-x: auto; }
  .gallery__main { min-height: 320px; }
}
</style>
