<script setup lang="ts">
// SAYFA: Favorilerim (/hesabim/favorilerim). Veri: favorites store (Firestore "favorites/{uid}").
import { computed } from 'vue'
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import { useCart } from '~/composables/useCart'

useSeoMeta({ title: 'Favorilerim' })

const { favorites, addToCart, toggleFavorite, quickView } = useCart()
const ids = computed(() => favorites.items.map((p) => p.id))
const addAll = () => favorites.items.forEach((p) => addToCart(p))
</script>

<template>
  <div class="favs">
    <header class="favs__head">
      <h1>Favorilerim <small>({{ favorites.count }})</small></h1>
      <BaseButton v-if="favorites.count" size="sm" variant="outline" @click="addAll">Tümünü Sepete Ekle</BaseButton>
    </header>
    <ProductGrid
      :products="favorites.items" :favorite-ids="ids" empty-text="Favori listeniz boş. Beğendiğiniz ürünlerdeki kalbe tıklayarak ekleyebilirsiniz."
      @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
    />
  </div>
</template>

<style scoped>
.favs__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.favs__head h1 { margin: 0; font-size: 22px; color: var(--color-text); }
.favs__head small { font-size: 14px; font-weight: 400; color: #5e6a75; }
</style>
