<script setup lang="ts">
// Organizma: Ürün ızgarası (kategori, arama, marka, kampanya, favoriler). Satırda 4 kart.
// loading iken iskelet kartlar gösterilir. Kart olaylarını (sepete ekle, favori, hızlı bakış) yukarı iletir.
import ProductCard from '~/components/molecules/ProductCard.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import type { Product } from '#types'

withDefaults(defineProps<{ products: Product[]; favoriteIds?: number[]; loading?: boolean; emptyText?: string }>(), {
  favoriteIds: () => [], loading: false, emptyText: 'Seçtiğin filtrelere uygun ürün bulunamadı.'
})
defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product]; 'quick-view': [product: Product] }>()
</script>

<template>
  <div v-if="loading" class="grid" aria-busy="true">
    <div v-for="n in 8" :key="n" class="grid__skeleton">
      <BaseSkeleton height="273px" radius="16px 16px 0 0" />
      <BaseSkeleton width="80%" height="14px" />
      <BaseSkeleton width="50%" height="14px" />
      <BaseSkeleton width="40%" height="36px" />
    </div>
  </div>
  <div v-else-if="products.length" class="grid">
    <ProductCard
      v-for="p in products" :key="p.id" :product="p" button-icon="cart" :favorite="favoriteIds.includes(p.id)"
      @add-to-cart="$emit('add-to-cart', $event)" @toggle-favorite="$emit('toggle-favorite', $event)" @quick-view="$emit('quick-view', $event)"
    />
  </div>
  <p v-else class="empty">{{ emptyText }}</p>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px 7px; margin: 0 -3.5px; }
.grid__skeleton { display: flex; flex-direction: column; gap: 10px; padding-bottom: 12px; border: 1px solid var(--color-border); border-radius: 16px; }
.grid__skeleton > :not(:first-child) { margin: 0 10px; }
.empty { padding: 40px; text-align: center; color: #737373; background: var(--color-bg-soft); border-radius: 12px; }
@media (max-width: 1100px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
