<script setup lang="ts">
// Molekül: Kampanya kutusu (banner). Telif kuralı gereği gerçek banner görseli yok:
// renkli zemin + başlık/alt başlık (+ varsa kampanyadaki ürünün kendi görselimiz).
import type { RouteTarget } from '#types'

withDefaults(defineProps<{
  title?: string
  subtitle?: string
  to: RouteTarget
  color?: string
  productImage?: string
  image?: string
  light?: boolean
  size?: 'sm' | 'md' | 'lg'
}>(), { title: '', subtitle: '', color: '#084793', productImage: '', image: '', light: false, size: 'md' })
const hide = (e: Event) => (e.target as HTMLElement).parentElement?.remove()
</script>

<template>
  <RouterLink :to="to" class="promo" :class="[`promo--${size}`, { 'promo--light': light }]" :style="{ background: color }">
    <img v-if="image" class="promo__full" :src="image" :alt="title" />
    <template v-else>
      <span class="promo__text">
        <strong class="promo__title">{{ title }}</strong>
        <span v-if="subtitle" class="promo__sub">{{ subtitle }}</span>
      </span>
      <span v-if="productImage" class="promo__img"><img :src="productImage" alt="" loading="lazy" @error="hide" /></span>
    </template>
  </RouterLink>
</template>

<style scoped>
.promo {
  position: relative; display: flex; align-items: center; gap: 12px; overflow: hidden;
  width: 100%; height: 100%; padding: 22px 26px; border-radius: 8px; color: #fff;
  transition: filter .2s;
}
.promo:hover { filter: brightness(1.06); }
.promo--light { color: #253d4e; }
.promo__full { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.promo__text { position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.promo__title { font-size: 22px; font-weight: 800; line-height: 1.15; }
.promo__sub { font-size: 15px; font-weight: 600; opacity: .92; }
.promo--lg .promo__title { font-size: 34px; }
.promo--lg .promo__sub { font-size: 20px; }
.promo--sm { padding: 14px 18px; }
.promo--sm .promo__title { font-size: 18px; }
.promo--sm .promo__sub { font-size: 13px; }
.promo__img {
  flex: 0 0 auto; display: flex; align-items: center; justify-content: center;
  height: 82%; max-width: 46%; aspect-ratio: 1; padding: 10px; border-radius: 10px; background: #fff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .18);
}
.promo__img img { max-width: 100%; max-height: 100%; object-fit: contain; }
</style>
