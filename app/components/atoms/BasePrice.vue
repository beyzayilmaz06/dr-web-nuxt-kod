<script setup>
import { computed } from 'vue'

// Atom: Fiyat. İndirim varsa eski fiyat üstü çizili gösterilir.
const props = defineProps({
  price: { type: Number, required: true },
  oldPrice: { type: Number, default: null }
})

// 1234.5 -> "1.234,50 TL" (Türkçe para formatı)
const format = (value) =>
  value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'

const hasDiscount = computed(() => props.oldPrice && props.oldPrice > props.price)
</script>

<template>
  <div class="price">
    <span v-if="hasDiscount" class="price__old">{{ format(oldPrice) }}</span>
    <span class="price__current">{{ format(price) }}</span>
  </div>
</template>

<style scoped>
.price { display: flex; flex-direction: column; gap: 2px; }
.price__old {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
  text-decoration: line-through;
}
.price__current {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-dark);
}
</style>
