<script setup lang="ts">
// Molekül: Ürün kartı. Ölçüler dr.com.tr "Sizin İçin Seçtiklerimiz" kartından:
// 230px genişlik, 10px iç boşluk, 16px köşe, 1px #f1f1f3 çerçeve,
// 273px yüksekliğinde #f7f7f8 resim alanı, 13px ürün adı ve yazar,
// 12px gri yayınevi, yeşil "Sepette" fiyat kutusu, 40px lacivert yuvarlak sepet butonu.
// Store'a dokunmaz: sepete ekleme, favori ve hızlı bakış olaylarını emit ile yukarı bildirir.
import { computed } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import ProductImage from '~/components/atoms/ProductImage.vue'
import ProductPrice from './ProductPrice.vue'
import type { Product } from '#types'

const props = withDefaults(defineProps<{ product: Product; buttonIcon?: 'plus' | 'cart'; favorite?: boolean }>(), {
  buttonIcon: 'plus', favorite: false
})
defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product]; 'quick-view': [product: Product] }>()

// Kitap dışı ürünlerde gerçek sitede yayınevi/marka satırı yoktur
const isBook = computed(() => !!props.product.format || props.product.kind === 'book')
const favText = computed(() => (props.product.favCount >= 1000 ? '1000+' : String(props.product.favCount)))
</script>

<template>
  <article class="card">
    <div class="card__image">
      <RouterLink :to="`/urun/${product.id}`" class="card__link" :aria-label="product.title">
        <ProductImage :product="product" :width="isBook ? 126 : 150" />
      </RouterLink>
      <span v-if="product.isNew" class="card__new">Yeni</span>
      <button type="button" class="card__fav-btn" :class="{ 'is-on': favorite }" :aria-pressed="favorite" :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="$emit('toggle-favorite', product)">
        <BaseIcon :name="favorite ? 'heart' : 'heart-o'" :size="20" />
      </button>
      <button type="button" class="card__quick" @click="$emit('quick-view', product)">Hızlı Bakış</button>
    </div>

    <div class="card__body">
      <div class="card__counts">
        <BaseRating v-if="product.ratingCount" :value="product.rating" :count="product.ratingCount" :size="11" />
        <span v-else></span>
        <span v-if="product.favCount" class="card__fav">
          <span class="card__fav-count">{{ favText }}</span>
          <span class="card__fav-text">kişi favoriledi!</span>
        </span>
      </div>

      <div class="card__content">
        <h3 class="card__title"><RouterLink :to="`/urun/${product.id}`">{{ product.title }}</RouterLink></h3>
        <span v-if="product.author" class="card__author">{{ product.author }}</span>
      </div>

      <div class="card__meta">
        <span v-if="product.publisher && isBook" class="card__publisher">{{ product.publisher }}</span>
        <span v-if="product.freeShipping" class="card__shipping">Kargo Bedava</span>
      </div>

      <div class="card__actions">
        <!-- İndirim varsa yeşil "Sepette" kutusu, yoksa düz fiyat -->
        <ProductPrice :price="product.price" :old-price="product.oldPrice" />

        <span v-if="product.soldOut" class="card__soldout">Tükendi</span>
        <button v-else type="button" class="card__add" aria-label="Sepete ekle" @click="$emit('add-to-cart', product)">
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
/* Sağ üst köşedeki lacivert "Yeni" etiketi: 12px, 8px iç boşluk, sol alt köşe 15px yuvarlak */
.card__new { z-index: 2;
  position: absolute; top: 0; right: 0;
  padding: 4px 8px; font-size: 12px; line-height: 20px;
  background: var(--color-primary); color: #fff;
  border-radius: 0 0 0 15px;
}

.card__link { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
.card__fav-btn {
  position: absolute; top: 10px; left: 10px; z-index: 2; width: 34px; height: 34px; padding: 0;
  display: flex; align-items: center; justify-content: center;
  border: none; border-radius: 50%; background: #fff; color: var(--color-primary); box-shadow: 0 1px 4px rgba(0,0,0,.12);
}
.card__fav-btn.is-on { color: var(--color-accent); }
.card__quick {
  position: absolute; left: 50%; bottom: 12px; z-index: 2; transform: translate(-50%, 8px); opacity: 0;
  height: 32px; padding: 0 14px; border: none; border-radius: 16px; background: rgba(8, 71, 147, .92); color: #fff;
  font-family: inherit; font-size: 12px; font-weight: 600; transition: opacity .2s, transform .2s;
}
.card:hover .card__quick, .card__quick:focus-visible { opacity: 1; transform: translate(-50%, 0); }
@media (hover: none) { .card__quick { display: none; } }

.card__body { display: flex; flex-direction: column; flex: 1; }
.card__counts { display: flex; justify-content: space-between; align-items: center; height: 17px; }
.card__fav { font-size: 10px; font-weight: 500; line-height: 15px; white-space: nowrap; }
.card__fav-count { color: var(--color-accent); margin-right: 3px; }
.card__fav-text { color: var(--color-primary); }

.card__content { margin-top: 2px; font-size: 13px; line-height: 19.2px; color: var(--color-dark); min-height: 39px; }
.card__author { font-weight: 700 !important; }
.card__title { font-weight: 400; }
.card__title, .card__author { display: inline; margin: 0; font-size: 13px; font-weight: 400; line-height: 19.2px; color: var(--color-dark); }
.card__title { margin-right: 4px; }
.card__title a:hover { text-decoration: underline; }

.card__meta { display: flex; flex-direction: column; justify-content: space-between; min-height: 72px; }
.card__shipping { font-size: 13px; line-height: 24px; color: var(--color-primary); }
.card__publisher { font-size: 12px; line-height: 24px; color: var(--color-publisher); }

.card__actions { display: flex; align-items: center; justify-content: space-between; margin-top: auto; height: 42px; }
.card__add {
  width: 40px; height: 40px; padding: 0;
  border: none; border-radius: 50%;
  background: var(--color-primary); color: #fff;
  display: flex; align-items: center; justify-content: center;
}
.card__soldout { font-size: 13px; font-weight: 600; color: var(--color-muted); }
.card__add:hover { filter: brightness(1.15); }
</style>
