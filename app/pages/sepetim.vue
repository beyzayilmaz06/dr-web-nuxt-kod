<script setup lang="ts">
// SAYFA: Sepetim (/sepetim). Render: CSR (ssr: false) — sepet tarayıcıda (localStorage) ya da
// üyenin Firestore "carts" belgesinde durur; sunucuda HTML üretmenin anlamı yok.
// Layout: checkout (sade header). Satırlar CartItem molekülü, sağda CheckoutSummary organizması.
import { ref, computed, onMounted } from 'vue'
import type { CartItem as CartLine, Product } from '#types'
import CartItem from '~/components/molecules/CartItem.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ModalShell from '~/components/molecules/ModalShell.vue'
import CheckoutSummary from '~/components/organisms/CheckoutSummary.vue'
import ProductCarousel from '~/components/organisms/ProductCarousel.vue'
import { useCart } from '~/composables/useCart'
import { useCatalogStore } from '~/stores/catalog'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { SHIPPING_TIERS } from '#shared/shipping'
import { formatPrice } from '~/utils/format'

definePageMeta({ layout: 'checkout' })
useSeoMeta({ title: 'Sepetim', robots: 'noindex' })

const { cart, favorites, addToCart, toggleFavorite, quickView } = useCart()
const catalog = useCatalogStore()
const auth = useAuthStore()
const ui = useUiStore()

// "Süper Fırsatlar" şeridi: indirimli ürünler (API)
const deals = ref<Product[]>([])
onMounted(async () => {
  try { deals.value = await catalog.fetchDeals() } catch { deals.value = [] }
})

// Kargo bedava eşiğine kalan tutar (shared/shipping.ts ile sunucu aynı kuralı kullanır)
const freeLimit = computed(() => SHIPPING_TIERS[SHIPPING_TIERS.length - 1]?.from ?? 1500)
const leftForFree = computed(() => Math.max(0, freeLimit.value - cart.subtotal))
const progress = computed(() => Math.min(100, Math.round((cart.subtotal / freeLimit.value) * 100)))

// Tahmini kargo tarihi: bugünden 2 gün sonra
const shipDate = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + 2)
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })
})

const favoriteLine = (line: CartLine) => toggleFavorite(line.product)
const confirmClear = ref(false)
function clearCart () {
  cart.clear()
  confirmClear.value = false
}

// Devam Et: üye değilse önce giriş penceresi, giriş olunca ödeme sayfasına
function checkout () {
  if (auth.isLoggedIn) navigateTo('/odeme')
  else ui.openLogin(() => { void navigateTo('/odeme') })
}
const favoriteIds = computed(() => favorites.items.map((p) => p.id))
</script>

<template>
  <div class="container cart">
    <div v-if="!cart.loaded" class="cart__loading"><BaseSpinner /> Sepet yükleniyor...</div>

    <!-- Boş sepet durumu -->
    <section v-else-if="!cart.items.length" class="cart__empty">
      <BaseIcon name="cart-o" :size="64" />
      <h1>Sepetinizde ürün bulunmuyor</h1>
      <p>Binlerce kitap, oyuncak ve elektronik ürün sizi bekliyor.</p>
      <BaseButton @click="navigateTo('/')">Alışverişe Başla</BaseButton>
    </section>

    <div v-else class="cart__grid">
      <section>
        <header class="cart__head">
          <h1>Sepetim <small>({{ cart.count }} ürün)</small></h1>
          <button type="button" class="cart__clear" @click="confirmClear = true"><BaseIcon name="trash" :size="16" /> Sepeti Boşalt</button>
        </header>

        <div class="cart__ship" role="status">
          <template v-if="leftForFree > 0">Sepetinize <b>{{ formatPrice(leftForFree) }}</b> daha ekleyin, kargo bedava olsun!</template>
          <template v-else><BaseIcon name="check" :size="16" /> Kargo bedava!</template>
          <span class="cart__bar"><span :style="{ width: progress + '%' }"></span></span>
        </div>

        <BaseCheckbox :checked="cart.allSelected" @change="cart.selectAll($event)">Tümünü Seç</BaseCheckbox>

        <div class="cart__lines">
          <CartItem
            v-for="line in cart.items" :key="line.product.id" :line="line" :favorite="favorites.has(line.product.id)" :ship-date="shipDate"
            @toggle-select="cart.toggleSelect" @toggle-favorite="favoriteLine" @change-qty="cart.setQty" @remove="cart.remove(line.product.id)"
          />
        </div>
      </section>

      <CheckoutSummary
        :items="cart.selectedItems" :subtotal="cart.subtotal" :discount="cart.discount" :shipping="cart.shipping" :total="cart.total"
        button-text="Sepeti Onayla" :disabled="cart.isEmpty" @submit="checkout"
      >
        <p v-if="cart.isEmpty" class="cart__hint">Devam etmek için en az bir ürün seçin.</p>
      </CheckoutSummary>
    </div>

    <ProductCarousel
      v-if="deals.length" title="Süper Fırsatlar" :products="deals" :per-view="5" button-icon="cart" :favorite-ids="favoriteIds"
      @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
    />

    <ModalShell :open="confirmClear" title="Sepeti Boşalt" :width="420" @close="confirmClear = false">
      <p>Sepetinizdeki tüm ürünler silinecek. Emin misiniz?</p>
      <div class="cart__confirm">
        <BaseButton variant="outline" @click="confirmClear = false">Vazgeç</BaseButton>
        <BaseButton variant="danger" @click="clearCart">Evet, Boşalt</BaseButton>
      </div>
    </ModalShell>
  </div>
</template>

<style scoped>
.cart { padding: 20px 8px 60px; }
.cart__loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 80px 0; color: #5e6a75; }
.cart__empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 60px 0; color: var(--color-primary); text-align: center; }
.cart__empty h1 { margin: 10px 0 0; font-size: 22px; color: var(--color-text); }
.cart__empty p { margin: 0 0 10px; color: #5e6a75; }
.cart__grid { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 30px; align-items: start; }
.cart__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.cart__head h1 { margin: 0; font-size: 24px; color: var(--color-text); }
.cart__head small { font-size: 14px; font-weight: 400; color: #5e6a75; }
.cart__clear { display: flex; align-items: center; gap: 6px; border: none; background: none; font: inherit; font-size: 13px; color: #5e6a75; cursor: pointer; }
.cart__clear:hover { color: var(--color-red, #e20714); }
.cart__ship { display: grid; gap: 8px; margin-bottom: 16px; padding: 12px 14px; border-radius: 8px; background: #eef7ee; font-size: 14px; color: var(--color-green, #009319); }
.cart__bar { height: 6px; border-radius: 3px; background: #d6ead6; overflow: hidden; }
.cart__bar span { display: block; height: 100%; background: var(--color-green, #009319); transition: width .3s; }
.cart__lines { display: grid; gap: 12px; }
.cart__hint { margin: 10px 0 0; font-size: 12px; color: var(--color-red, #e20714); }
.cart__confirm { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
@media (max-width: 1024px) { .cart__grid { grid-template-columns: 1fr; } }
</style>
