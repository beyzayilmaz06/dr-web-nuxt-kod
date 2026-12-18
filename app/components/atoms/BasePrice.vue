<script setup lang="ts">
// Atom: Fiyat. İndirim varsa eski fiyat üstü çizili gösterilir.
import { computed } from 'vue'
import { formatPrice } from '~/utils/format'

const props = withDefaults(defineProps<{ price: number; oldPrice?: number | null }>(), { oldPrice: null })
const hasDiscount = computed(() => props.oldPrice !== null && props.oldPrice > props.price)
</script>

<template>
  <div class="price">
    <span v-if="hasDiscount" class="price__old">{{ formatPrice(oldPrice ?? 0) }}</span>
    <span class="price__current">{{ formatPrice(price) }}</span>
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
