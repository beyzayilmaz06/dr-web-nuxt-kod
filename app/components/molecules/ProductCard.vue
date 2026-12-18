<script setup>
import { ref, computed, watch } from 'vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'

// Molekül: Ürün kartı. Ölçüler dr.com.tr "Sizin İçin Seçtiklerimiz" kartından:
// 230px genişlik, 10px iç boşluk, 16px köşe, 1px #f1f1f3 çerçeve,
// 273px yüksekliğinde #f7f7f8 resim alanı, 13px ürün adı ve yazar,
// 12px gri yayınevi, yeşil "Sepette" fiyat kutusu, 40px lacivert yuvarlak sepet butonu.
const props = defineProps({
  buttonIcon: { type: String, default: 'plus' }, // 'plus' veya 'cart' (bazı bölümlerde sepet ikonu var)
  product: { type: Object, required: true }
  // { id, title, author, publisher, image, price, oldPrice, rating, ratingCount, favCount, basketDeal }
})
defineEmits(['add-to-cart'])
const failed = ref(false) // görsel yüklenmezse CSS kapak gösterilir
// Kitap mı? Kitap dışı ürünlerde gerçek sitede yayınevi/marka satırı yoktur ve
// resmin üzerinde gezinince 2. ve 3. görsel gösterilir (altta noktalar).
const isBook = computed(() => !!props.product.format || props.product.kind === 'book')
const gallery = ref([])
const current = ref(0)
const buildGallery = () => {
  const img = props.product.image || ''
  gallery.value = !isBook.value && /-1\.jpg$/.test(img) ? [1, 2, 3].map((n) => img.replace(/-1\.jpg$/, `-${n}.jpg`)) : [img]
  current.value = 0
}
buildGallery()
watch(() => props.product.id, buildGallery)
// 2. veya 3. görsel yoksa listeden çıkar
const dropImage = (i) => {
  if (i === 0) { failed.value = true; return }
  gallery.value = gallery.value.filter((_, k) => k !== i)
  current.value = 0
}

const fmt = (v) => v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'
const stars = computed(() => Math.round(props.product.rating || 0))
const favText = computed(() => {
  const n = props.product.favCount || 0
  return n >= 1000 ? '1000+' : n
})
</script>

<template>
  <article class="card">
    <RouterLink :to="`/urun/${product.id}`" class="card__image">
      <template v-if="product.image && !failed">
        <img :src="gallery[current]" :alt="product.title" loading="lazy" @error="dropImage(current)" />
        <!-- Ek görseller: önceden yüklenir, yoksa listeden çıkar -->
        <img v-for="(g, i) in gallery.slice(1)" :key="g" :src="g" alt="" class="card__preload" loading="lazy" @error="dropImage(i + 1)" />
        <span v-if="gallery.length > 1" class="card__zones" @mouseleave="current = 0">
          <span v-for="(g, i) in gallery" :key="g" @mouseenter="current = i" />
        </span>
        <span v-if="gallery.length > 1" class="card__dots">
          <i v-for="(g, i) in gallery" :key="g" :class="{ 'is-on': i === current }" />
        </span>
      </template>
      <!-- Görseli yüklenmeyen ürünler: kitaplara CSS kapak, diğerlerine sade kutu -->
      <span v-else class="card__cover" :class="{ 'card__cover--box': !isBook }" :style="{ background: isBook ? (product.coverColor || '#37474f') : '#eef2f7' }">
        <span class="card__cover-title">{{ product.title }}</span>
        <span class="card__cover-author">{{ product.author }}</span>
      </span>
      <span v-if="product.isNew" class="card__new">Yeni</span>
    </RouterLink>

    <div class="card__body">
      <div class="card__counts">
        <span v-if="product.ratingCount" class="card__stars">
          <BaseIcon v-for="i in 5" :key="i" name="star" :size="11" :class="{ 'is-on': i <= stars }" />
          <span class="card__star-count">({{ product.ratingCount || 0 }})</span>
        </span>
        <span v-else></span>
        <span v-if="product.favCount" class="card__fav">
          <span class="card__fav-count">{{ favText }}</span>
          <span class="card__fav-text">kişi favoriledi!</span>
        </span>
      </div>

      <div class="card__content">
        <h3 class="card__title"><RouterLink :to="`/urun/${product.id}`">{{ product.title }}</RouterLink></h3>
        <h3 v-if="product.author" class="card__author">{{ product.author }}</h3>
      </div>

      <div class="card__meta">
        <span v-if="product.publisher && isBook" class="card__publisher">{{ product.publisher }}</span>
        <span v-if="product.freeShipping" class="card__shipping">Kargo Bedava</span>
      </div>

      <div class="card__actions">
        <!-- İndirim varsa yeşil "Sepette" kutusu, yoksa düz fiyat -->
        <div v-if="product.oldPrice" class="price-badge">
          <span class="price-badge__label">Sepette</span>
          <span class="price-badge__prices">
            <span class="price-badge__old">{{ fmt(product.oldPrice) }}</span>
            <span class="price-badge__new">{{ fmt(product.price) }}</span>
          </span>
        </div>
        <div v-else class="card__price">{{ fmt(product.price) }}</div>

        <span v-if="product.soldOut" class="card__soldout">Tükendi</span>
        <button v-else class="card__add" aria-label="Sepete ekle" @click="$emit('add-to-cart', product)">
          <BaseIcon :name="buttonIcon" :size="18" />
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex; flex-direction: column;
  width: 100%; height: 100%;
  padding: 10px;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
}
.card__image {
  display: flex; align-items: center; justify-content: center;
  height: 273px; margin: -10px -10px 10px;
  background: var(--color-bg-soft);
}
.card__image { position: relative; }
.card__image img { max-width: 180px; height: 194px; object-fit: contain; }
.card__cover {
  width: 126px; height: 194px; padding: 22px 10px 12px 16px;
  display: flex; flex-direction: column; justify-content: space-between;
  color: #fff; text-align: center; box-shadow: 2px 3px 8px rgba(0,0,0,.25);
  background-image: linear-gradient(90deg, rgba(0,0,0,.25) 0 8px, transparent 8px) !important;
}
.card__cover--box { width: 150px; padding: 14px; justify-content: center; gap: 8px; color: #253d4e; box-shadow: none; border-radius: 8px; background-image: none !important; }
.card__cover--box .card__cover-title { font-family: inherit; text-transform: none; font-size: 13px; }
.card__preload { position: absolute; width: 1px !important; height: 1px !important; opacity: 0; pointer-events: none; }
.card__zones { position: absolute; inset: 0; display: flex; z-index: 1; }
.card__zones span { flex: 1; }
.card__dots { position: absolute; bottom: 12px; left: 0; right: 0; display: flex; justify-content: center; gap: 5px; }
.card__dots i { width: 6px; height: 6px; border-radius: 50%; background: #c9d3de; }
.card__dots i.is-on { background: var(--color-primary); }
.card__cover-title { overflow-wrap: anywhere; hyphens: auto; font-family: Georgia, serif; font-size: 12px; font-weight: 700; text-transform: uppercase; line-height: 1.3; }
.card__cover-author { font-size: 9px; opacity: .85; }
/* Sağ üst köşedeki lacivert "Yeni" etiketi: 12px, 8px iç boşluk, sol alt köşe 15px yuvarlak */
.card__new { z-index: 2;
  position: absolute; top: 0; right: 0;
  padding: 4px 8px; font-size: 12px; line-height: 20px;
  background: var(--color-primary); color: #fff;
  border-radius: 0 0 0 15px;
}

.card__body { display: flex; flex-direction: column; flex: 1; }
.card__counts { display: flex; justify-content: space-between; align-items: center; height: 17px; }
.card__stars { display: flex; align-items: center; gap: 1px; color: #d6d6d6; }
.card__stars .is-on { color: #ffc107; }
.card__star-count { margin-left: 3px; font-size: 10px; line-height: 15px; color: #a7a7a7; }
.card__fav { font-size: 10px; font-weight: 500; line-height: 15px; white-space: nowrap; }
.card__fav-count { color: var(--color-accent); margin-right: 3px; }
.card__fav-text { color: var(--color-primary); }

.card__content { margin-top: 2px; font-size: 13px; line-height: 19.2px; color: var(--color-dark); min-height: 39px; }
.card__author { font-weight: 700 !important; }
.card__title, .card__author { display: inline; margin: 0; font-size: 13px; font-weight: 400; line-height: 19.2px; color: var(--color-dark); }
.card__title { margin-right: 4px; }
.card__title a:hover { text-decoration: underline; }

.card__meta { display: flex; flex-direction: column; justify-content: space-between; min-height: 72px; }
.card__shipping { font-size: 13px; line-height: 24px; color: var(--color-primary); }
.card__publisher { font-size: 12px; line-height: 24px; color: var(--color-publisher); }

.card__actions { display: flex; align-items: center; justify-content: space-between; margin-top: auto; height: 42px; }
.price-badge {
  display: flex; height: 42px; flex-shrink: 0;
  border: 1px solid var(--color-success-border); border-radius: 8px; overflow: hidden;
}
.price-badge__label {
  display: flex; align-items: center; padding: 5px;
  background: var(--color-success-bg); color: var(--color-success);
  font-size: 12px; font-weight: 500;
}
.price-badge__prices {
  display: flex; flex-direction: column; justify-content: center;
  padding: 1px 6px; background: #fff; white-space: nowrap;
  font-size: 14px; font-weight: 700; line-height: 19.09px; color: var(--color-success);
}
.price-badge__old { font-size: 11px; font-weight: 500; color: var(--color-muted); text-decoration: line-through; }
.card__price { font-size: 18px; font-weight: 800; line-height: 24px; color: var(--color-primary); }
.card__add {
  width: 40px; height: 40px; padding: 0;
  border: none; border-radius: 50%;
  background: var(--color-primary); color: #fff;
  display: flex; align-items: center; justify-content: center;
}
.card__soldout { font-size: 13px; font-weight: 600; color: var(--color-muted); }
.card__add:hover { filter: brightness(1.15); }
</style>
