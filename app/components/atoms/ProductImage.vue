<script setup>
// Atom: Ürün görseli. Görseli olan ürünlerde <img>, olmayan kitaplarda CSS ile çizilmiş kapak.
// width verilir, yükseklik kitap oranında (1:1.54) hesaplanır. Orijinal görseller eklenince
// product.image dolacak ve otomatik <img> gösterilecek.
import { ref, computed, watch } from 'vue'
const props = defineProps({
  product: { type: Object, required: true },
  width: { type: Number, default: 126 },
  large: { type: Boolean, default: false } // ürün sayfasında büyük (600px) görsel
})
// Görsel yüklenemezse (dosya yoksa / internet yoksa) CSS kapağa düş
const failed = ref(false)
watch(() => props.product.id, () => { failed.value = false })
const src = computed(() => props.large ? props.product.image.replace('/180x245-0/', '/600x600-0/') : props.product.image)
const h = computed(() => Math.round(props.width * 1.54))
// Kitap değilse (format alanı yok) kitap kapağı yerine sade bir kutu çiz
const isBook = computed(() => !!props.product.format || props.product.kind === 'book')
const scale = computed(() => props.width / 126) // yazılar kapakla birlikte büyüsün
</script>

<template>
 <img v-if="product.image && !failed" class="pimg" :src="src" @error="failed = true" :alt="product.title" :style="{ width: width + 'px', height: h + 'px' }" />
  <span
    v-else class="pimg pimg--cover" :class="{ 'pimg--box': !isBook }"
    :style="{ width: width + 'px', height: h + 'px', backgroundColor: isBook ? (product.coverColor || '#37474f') : '#f3f6fa', '--s': scale }"
  >
    <span class="pimg__title">{{ product.title }}</span>
    <span class="pimg__author">{{ product.author || product.publisher }}</span>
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
.pimg--box { color: #253d4e; box-shadow: none; background-image: none; justify-content: center; gap: 8px; border-radius: 8px; }
.pimg--box .pimg__title { font-family: inherit; text-transform: none; }
.pimg__title { overflow-wrap: anywhere; font-family: Georgia, serif; font-size: calc(12px * var(--s)); font-weight: 700; line-height: 1.3; text-transform: uppercase; }
.pimg__author { font-size: calc(9px * var(--s)); opacity: .85; }
</style>
