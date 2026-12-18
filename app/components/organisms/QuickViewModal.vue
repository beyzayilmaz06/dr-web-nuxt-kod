<script setup lang="ts">
// Organizma: Hızlı ürün önizleme penceresi. Ürün kartındaki "Hızlı Bakış"a basınca açılır;
// ürün sayfasına gitmeden görsel, fiyat, adet seçip sepete ekleme yapılır.
import { ref, computed, watch } from 'vue'
import ModalShell from '~/components/molecules/ModalShell.vue'
import ProductPrice from '~/components/molecules/ProductPrice.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import ProductImage from '~/components/atoms/ProductImage.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import { useUiStore } from '~/stores/ui'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

const ui = useUiStore()
const cart = useCartStore()
const favorites = useFavoritesStore()
const product = computed(() => ui.quickViewProduct)
const open = computed(() => ui.modal === 'quickView' && !!product.value)
const qty = ref(1)
watch(product, () => { qty.value = 1 })

const add = () => { if (product.value) { cart.add(product.value, qty.value); ui.closeModal() } }
const goDetail = () => { const id = product.value?.id; ui.closeModal(); if (id) void navigateTo(`/urun/${id}`) }
</script>

<template>
  <ModalShell :open="open" title="Hızlı Bakış" :width="720" @close="ui.closeModal()">
    <div v-if="product" class="qv">
      <div class="qv__img"><ProductImage :product="product" :width="200" /></div>
      <div class="qv__info">
        <h3 class="qv__title">{{ product.title }}</h3>
        <p v-if="product.author" class="qv__author">{{ product.author }}</p>
        <p class="qv__pub">{{ product.publisher }}</p>
        <BaseRating v-if="product.ratingCount" :value="product.rating" :count="product.ratingCount" />
        <div class="qv__price"><ProductPrice :price="product.price" :old-price="product.oldPrice" size="lg" show-percent /></div>
        <p v-if="product.freeShipping" class="qv__ship"><BaseIcon name="truck" :size="16" /> Kargo Bedava</p>
        <p v-if="product.soldOut" class="qv__soldout">Bu ürün şu an stokta yok.</p>
        <div v-else class="qv__buy">
          <QuantitySelector :qty="qty" :removable="false" @change="qty = $event" />
          <BaseButton size="lg" @click="add"><BaseIcon name="cart" :size="18" /> Sepete Ekle</BaseButton>
          <button type="button" class="qv__fav" :class="{ 'is-on': favorites.has(product.id) }" :aria-label="favorites.has(product.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="favorites.toggle(product)">
            <BaseIcon :name="favorites.has(product.id) ? 'heart' : 'heart-o'" :size="22" />
          </button>
        </div>
        <button type="button" class="qv__detail" @click="goDetail">Ürün detayına git ›</button>
      </div>
    </div>
  </ModalShell>
</template>

<style scoped>
.qv { display: flex; gap: 28px; }
.qv__img { flex: 0 0 240px; display: flex; align-items: center; justify-content: center; padding: 20px; border-radius: 12px; background: var(--color-bg-soft); }
.qv__info { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.qv__title { margin: 0; font-size: 20px; font-weight: 600; line-height: 1.3; }
.qv__author { margin: 0; font-weight: 700; }
.qv__pub { margin: 0; font-size: 13px; color: var(--color-publisher); }
.qv__price { margin: 8px 0; }
.qv__ship { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 13px; color: var(--color-primary); }
.qv__soldout { color: var(--color-muted); }
.qv__buy { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
.qv__buy :deep(.qty) { margin-top: 0; height: 48px; }
.qv__fav { width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--color-border); border-radius: 8px; background: #fff; color: var(--color-primary); }
.qv__fav.is-on { color: var(--color-accent); }
.qv__detail { align-self: flex-start; margin-top: 12px; padding: 0; border: none; background: none; color: var(--color-primary); font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
@media (max-width: 600px) { .qv { flex-direction: column; } .qv__img { flex-basis: auto; } }
</style>
