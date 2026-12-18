<script setup lang="ts">
// Molekül: Ürün fiyatı. İndirim varsa yeşil "Sepette" kutusu (eski fiyat üstü çizili), yoksa düz lacivert fiyat.
// size="lg" ürün detay sayfasındaki büyük hali.
import { computed } from 'vue'
import { formatPrice, discountPercent } from '~/utils/format'

const props = withDefaults(defineProps<{ price: number; oldPrice?: number; size?: 'md' | 'lg'; showPercent?: boolean }>(), {
  oldPrice: undefined, size: 'md', showPercent: false
})
const percent = computed(() => discountPercent(props.oldPrice, props.price))
</script>

<template>
  <div v-if="percent" class="price-badge" :class="`price-badge--${size}`">
    <span class="price-badge__label">Sepette<template v-if="showPercent"><br />%{{ percent }}</template></span>
    <span class="price-badge__prices">
      <span class="price-badge__old">{{ formatPrice(oldPrice) }}</span>
      <span class="price-badge__new">{{ formatPrice(price) }}</span>
    </span>
  </div>
  <div v-else class="price-plain" :class="`price-plain--${size}`">{{ formatPrice(price) }}</div>
</template>

<style scoped>
.price-badge { display: flex; height: 42px; flex-shrink: 0; border: 1px solid var(--color-success-border); border-radius: 8px; overflow: hidden; }
.price-badge__label { display: flex; align-items: center; padding: 5px; background: var(--color-success-bg); color: var(--color-success); font-size: 12px; font-weight: 500; text-align: center; }
.price-badge__prices { display: flex; flex-direction: column; justify-content: center; padding: 1px 6px; background: #fff; white-space: nowrap; font-size: 14px; font-weight: 700; line-height: 19.09px; color: var(--color-success); }
.price-badge__old { font-size: 11px; font-weight: 500; color: var(--color-muted); text-decoration: line-through; }
.price-badge--lg { height: 58px; }
.price-badge--lg .price-badge__label { padding: 6px 10px; font-size: 14px; }
.price-badge--lg .price-badge__prices { padding: 2px 12px; font-size: 22px; line-height: 28px; }
.price-badge--lg .price-badge__old { font-size: 14px; }
.price-plain { font-size: 18px; font-weight: 800; line-height: 24px; color: var(--color-primary); white-space: nowrap; }
.price-plain--lg { font-size: 26px; line-height: 34px; }
</style>
