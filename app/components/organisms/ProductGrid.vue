<script setup>
// Organizma: Ürün ızgarası (kategori ve arama sayfalarında). Satırda 4 kart.
import ProductCard from '@/components/molecules/ProductCard.vue'
defineProps({ products: { type: Array, required: true } })
defineEmits(['add-to-cart'])
</script>

<template>
  <div v-if="products.length" class="grid">
    <ProductCard v-for="p in products" :key="p.id" :product="p" button-icon="cart" @add-to-cart="$emit('add-to-cart', $event)" />
  </div>
  <p v-else class="empty">Seçtiğin filtrelere uygun ürün bulunamadı.</p>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px 7px; margin: 0 -3.5px; }
.empty { padding: 40px; text-align: center; color: #737373; background: var(--color-bg-soft); border-radius: 12px; }
@media (max-width: 1100px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
