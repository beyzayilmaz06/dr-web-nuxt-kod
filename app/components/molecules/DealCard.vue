<script setup lang="ts">
// Molekül: "Günün Fırsatı" kutusundaki yatay ürün kartı (resim solda, bilgi sağda).
import ProductImage from '~/components/atoms/ProductImage.vue'
import { formatPrice } from '~/utils/format'
import type { Product } from '#types'

defineProps<{ product: Product }>()
</script>

<template>
  <RouterLink :to="`/urun/${product.id}`" class="deal">
    <span class="deal__image"><ProductImage :product="product" :width="70" /></span>
    <span class="deal__info">
      <span class="deal__title">{{ product.title }}</span>
      <span class="price-badge">
        <span class="price-badge__label">Sepette</span>
        <span class="price-badge__prices">
          <span v-if="product.oldPrice" class="price-badge__old">{{ formatPrice(product.oldPrice) }}</span>
          <span class="price-badge__new">{{ formatPrice(product.price) }}</span>
        </span>
      </span>
    </span>
  </RouterLink>
</template>

<style scoped>
.deal { display: flex; gap: 14px; height: 100%; padding: 10px; background: #fff; border-radius: 8px; }
.deal__image { flex: 0 0 150px; display: flex; align-items: center; justify-content: center; background: var(--color-bg-soft); border-radius: 6px; }
.deal__image img { max-height: 160px; object-fit: contain; }
.deal__info { display: flex; flex-direction: column; justify-content: space-between; padding: 6px 0; }
.deal__title {
  font-size: 13px; line-height: 19.2px; color: var(--color-dark);
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}
.price-badge { display: inline-flex; align-self: flex-start; height: 42px; border: 1px solid var(--color-success-border); border-radius: 8px; overflow: hidden; }
.price-badge__label { display: flex; align-items: center; padding: 5px; background: var(--color-success-bg); color: var(--color-success); font-size: 12px; font-weight: 500; }
.price-badge__prices { display: flex; flex-direction: column; justify-content: center; padding: 1px 6px; font-size: 14px; font-weight: 700; line-height: 19.09px; color: var(--color-success); }
.price-badge__old { font-size: 11px; font-weight: 500; color: var(--color-muted); text-decoration: line-through; }
</style>
