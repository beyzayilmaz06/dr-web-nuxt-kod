<script setup lang="ts">
// Atom: Ürün görseli. Telif kuralı gereği gerçek ürün fotoğrafı kullanılmaz:
// kitaplarda CSS ile çizilmiş kapak, diğer ürünlerde ürün adının yazdığı renkli bir kutu gösterilir.
// İleride product.image doldurulursa (kendi görselimiz) otomatik <img> gösterilir.
// width verilir, yükseklik kitap oranında (1:1.54) hesaplanır.
import { ref, computed, watch } from 'vue'
import type { ProductSummary } from '#types'

const props = withDefaults(defineProps<{ product: ProductSummary; width?: number; tone?: number }>(), { width: 126, tone: 0 })

// Görsel yüklenemezse (dosya yoksa) çizilmiş kapağa düş
const failed = ref(false)
watch(() => props.product.id, () => { failed.value = false })
const h = computed(() => Math.round(props.width * 1.54))
const isBook = computed(() => !!props.product.format || props.product.kind === 'book')
const scale = computed(() => props.width / 126) // yazılar kapakla birlikte büyüsün
// tone: galeride aynı ürünün "farklı açıları" için rengi biraz açar/koyulaştırır
const filter = computed(() => (props.tone ? `brightness(${1 + props.tone * 0.12})` : undefined))
const color = computed(() => props.product.coverColor || '#37474f')
</script>

<template>
  <img v-if="product.image && !failed" class="pimg" :src="product.image" :alt="product.title" :style="{ width: width + 'px', height: h + 'px' }" @error="failed = true" />
  <span
    v-else-if="isBook" class="pimg pimg--cover" role="img" :aria-label="product.title"
    :style="{ width: width + 'px', height: h + 'px', backgroundColor: color, filter, '--s': scale }"
  >
    <span class="pimg__title">{{ product.title }}</span>
    <span class="pimg__author">{{ product.author || product.publisher }}</span>
  </span>
  <span
    v-else class="pimg pimg--box" role="img" :aria-label="product.title"
    :style="{ width: width + 'px', height: h + 'px', '--c': color, filter, '--s': scale }"
  >
    <span class="pimg__brand">{{ product.publisher }}</span>
    <span class="pimg__title">{{ product.title }}</span>
  </span>
</template>

<style scoped>
.pimg { display: block; object-fit: contain; }
.pimg--cover {
  display: flex; flex-direction: column; justify-content: space-between;
  padding: calc(22px * var(--s)) calc(10px * var(--s)) calc(12px * var(--s)) calc(16px * var(--s));
  color: #fff; text-align: center; box-shadow: 2px 3px 8px rgba(0, 0, 0, .25);
  background-image: linear-gradient(90deg, rgba(0, 0, 0, .25) 0 calc(8px * var(--s)), transparent 0);
}
.pimg--box {
  display: flex; flex-direction: column; justify-content: center; align-items: center; gap: calc(8px * var(--s));
  padding: calc(12px * var(--s)); border-radius: 8px; text-align: center; color: #253d4e;
  background: linear-gradient(160deg, #fff 0%, color-mix(in srgb, var(--c) 14%, #fff) 100%);
  border: 1px solid color-mix(in srgb, var(--c) 25%, #fff);
}
.pimg--box .pimg__title { font-family: inherit; text-transform: none; font-weight: 600; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.pimg__brand { padding: 2px calc(8px * var(--s)); border-radius: 10px; background: var(--c); color: #fff; font-size: calc(9px * var(--s)); font-weight: 700; letter-spacing: .5px; text-transform: uppercase; }
.pimg__title { overflow-wrap: anywhere; font-family: Georgia, serif; font-size: calc(12px * var(--s)); font-weight: 700; line-height: 1.3; text-transform: uppercase; }
.pimg__author { font-size: calc(9px * var(--s)); opacity: .85; }
</style>
