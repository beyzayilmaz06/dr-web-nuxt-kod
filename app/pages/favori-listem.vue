<script setup>
// SAYFA: Favori Listem (/favori-listem). Ürün sayfasındaki kalp / "Kitaplığıma Ekle" ile eklenenler.
import { useFavoritesStore } from '@/stores/favorites'
import { useCartStore } from '@/stores/cart'
import ProductCard from '@/components/molecules/ProductCard.vue'

const fav = useFavoritesStore()
const cart = useCartStore()
</script>

<template>
  <div class="container favs">
    <div v-if="!fav.items.length" class="favs__empty">
      <h3>Favori Listeniz Boş</h3>
      <p>Beğendiğiniz ürünleri kalp ikonuna tıklayarak listenize ekleyebilirsiniz.</p>
      <RouterLink to="/" class="favs__cta">Hemen Alışverişe Başla</RouterLink>
    </div>

    <template v-else>
      <h1 class="favs__title">Favori Listem</h1>
      <p class="favs__count">{{ fav.count }} ürün listelenmektedir.</p>
      <div class="favs__grid">
        <div v-for="p in fav.items" :key="p.id" class="favs__item">
          <ProductCard :product="p" button-icon="cart" @add-to-cart="cart.add" />
          <button class="favs__remove" aria-label="Favorilerden çıkar" @click="fav.toggle(p)">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 20.6S3 14.7 2.3 9.2C1.9 6 4 3.4 7 3.3c2.2 0 3.9 1.3 5 3 1.1-1.7 2.8-3 5-3 3 .1 5.1 2.7 4.7 5.9C21 14.7 12 20.6 12 20.6z" /></svg>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.favs { padding: 30px 8px 80px; }
.favs__empty { padding: 60px 0 150px; text-align: center; color: var(--color-text); }
.favs__empty h3 { margin: 0; font-size: 16.38px; font-weight: 700; line-height: 25px; }
.favs__empty p { margin: 7px 0 0; font-size: 14px; }
.favs__cta { display: inline-block; margin-top: 31px; width: 224px; height: 44px; line-height: 44px; border-radius: 6px; background: var(--color-primary); color: #fff; font-size: 16px; font-weight: 600; }
.favs__title { margin: 0 0 4px; font-size: 24px; font-weight: 600; line-height: 36px; color: var(--color-text); }
.favs__count { margin: 0 0 29px; font-size: 12px; color: #5e6a75; }
.favs__grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 13px; }
.favs__item { position: relative; }
.favs__remove {
  position: absolute; top: 10px; left: 10px; width: 34px; height: 34px; border: none; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, .15); display: flex; align-items: center; justify-content: center;
}
.favs__remove svg { fill: var(--color-accent); }
.favs__remove:hover { transform: scale(1.08); }
@media (max-width: 1100px) { .favs__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) { .favs__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
