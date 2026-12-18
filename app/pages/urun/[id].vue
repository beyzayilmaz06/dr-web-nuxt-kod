<script setup lang="ts">
// SAYFA: Ürün detay (/urun/20001). Render: SSR (ürün adı ve fiyatı arama motorlarına HTML olarak gider).
// Dinamik rota: pages/urun/[id].vue
// Veri: GET /api/products/:id (ürün, galeri, varyantlar), /similar (benzer ürünler), /reviews (örnek yorumlar).
// Üyelerin yazdığı yorumlar Firestore "reviews" koleksiyonundan tarayıcıda eklenir.
import { ref, computed, watch, onMounted } from 'vue'
import type { Review } from '#types'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import ProductPrice from '~/components/molecules/ProductPrice.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ProductGallery from '~/components/organisms/ProductGallery.vue'
import ProductReviews from '~/components/organisms/ProductReviews.vue'
import ProductCarousel from '~/components/organisms/ProductCarousel.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useAccountStore } from '~/stores/account'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useCart } from '~/composables/useCart'
import { useToast } from '~/composables/useToast'
import { useSeo } from '~/composables/useSeo'
import { toPageError } from '~/utils/errors'

const route = useRoute()
const catalog = useCatalogStore()
const account = useAccountStore()
const auth = useAuthStore()
const ui = useUiStore()
const toast = useToast()
const { addToCart, toggleFavorite, quickView, favorites, openMiniCart } = useCart()

const id = computed(() => Number(route.params.id))
if (!Number.isInteger(id.value) || id.value <= 0) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Ürün bulunamadı', fatal: true })

// Ürün bilgisi sayfa için şart (hata -> 404 sayfası); benzerler ve yorumlar ayrı istek, gelmese de sayfa açılır
const { data: detail, error } = await useAsyncData(() => `product:${id.value}`, () => catalog.fetchProduct(id.value), { watch: [id] })
if (error.value) throw toPageError(error.value, 'Ürün bulunamadı')
const { data: similar } = useAsyncData(() => `similar:${id.value}`, () => catalog.fetchSimilar(id.value), { watch: [id], lazy: true })
const { data: sampleReviews } = useAsyncData(() => `reviews:${id.value}`, () => catalog.fetchReviews(id.value), { watch: [id], lazy: true })

const product = computed(() => detail.value?.product ?? null)
const isBook = computed(() => !!product.value?.format)
const crumbs = computed(() => {
  const d = detail.value
  const items: { label: string; to?: string }[] = [{ label: 'Ana sayfa', to: '/' }]
  if (d?.category) items.push({ label: d.category.title, to: `/kategori/${d.category.slug}` })
  if (d?.category && d.sub) items.push({ label: d.sub.label, to: `/kategori/${d.category.slug}/${d.sub.slug}` })
  if (d) items.push({ label: d.product.title })
  return items
})

// Varyant (kapak türü / renk) ve adet seçimi
const variantId = ref('')
watch(detail, (d) => { variantId.value = d?.variants.find((v) => v.inStock)?.id ?? '' }, { immediate: true })
const variant = computed(() => detail.value?.variants.find((v) => v.id === variantId.value) ?? null)
const qty = ref(1)
const soldOut = computed(() => !!product.value?.soldOut || !variant.value?.inStock)
const isFav = computed(() => (product.value ? favorites.has(product.value.id) : false))

function buy () {
  if (!product.value || soldOut.value) return
  addToCart(product.value, qty.value, variant.value?.label)
  qty.value = 1
}
function buyNow () {
  buy()
  openMiniCart()
}

// Yorumlar: örnek yorumlar (API) + üyelerin yorumları (Firestore, sadece tarayıcıda)
const memberReviews = ref<Review[]>([])
const loadMemberReviews = async () => {
  try { memberReviews.value = await account.productReviews(id.value) } catch { memberReviews.value = [] }
}
onMounted(loadMemberReviews)
watch(id, loadMemberReviews)
const allReviews = computed(() => [...memberReviews.value, ...(sampleReviews.value?.items ?? [])])
const summary = computed(() => {
  const list = allReviews.value
  const distribution = [5, 4, 3, 2, 1].map((star) => list.filter((r) => r.rating === star).length)
  const average = list.length ? list.reduce((t, r) => t + r.rating, 0) / list.length : 0
  return { average, count: list.length, distribution }
})
const submitting = ref(false)
async function submitReview (input: { rating: number; title: string; text: string }) {
  if (!product.value) return
  submitting.value = true
  try {
    const review = await account.addReview({ ...input, productId: product.value.id, productTitle: product.value.title })
    memberReviews.value = [review, ...memberReviews.value]
    toast.success('Yorumunuz yayınlandı. Teşekkürler!')
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Yorum gönderilemedi.')
  } finally {
    submitting.value = false
  }
}

const tab = ref<'desc' | 'info'>('desc')
const favoriteIds = computed(() => favorites.items.map((p) => p.id))

useSeo({
  title: () => product.value?.title ?? 'Ürün',
  description: () => detail.value?.description.slice(0, 155) ?? ''
})
</script>

<template>
  <div v-if="detail && product" class="container pdp">
    <Breadcrumb :items="crumbs" />

    <div class="pdp__row">
      <ProductGallery class="pdp__gallery" :product="product" :count="detail.gallery.length || 1" />

      <div class="pdp__info">
        <div class="pdp__badges">
          <BaseBadge v-if="product.isNew">Yeni</BaseBadge>
          <BaseBadge v-if="product.freeShipping" variant="success">Kargo Bedava</BaseBadge>
          <BaseBadge v-if="product.preOrder" variant="dark">Ön Sipariş</BaseBadge>
        </div>
        <h1 class="pdp__title">{{ product.title }}</h1>
        <p class="pdp__meta">
          <span v-if="product.author"><b>Yazar:</b> <NuxtLink :to="{ path: '/arama', query: { q: product.author } }">{{ product.author }}</NuxtLink></span>
          <span v-if="product.publisher">
            <b>{{ isBook ? 'Yayınevi' : 'Marka' }}:</b>
            <NuxtLink :to="detail.brand ? `/marka/${detail.brand.slug}` : { path: '/arama', query: { q: product.publisher } }">{{ product.publisher }}</NuxtLink>
          </span>
        </p>
        <a href="#reviews-title" class="pdp__rating">
          <BaseRating :value="summary.average || product.rating" :count="summary.count" />
        </a>

        <ProductPrice :price="product.price" :old-price="product.oldPrice" size="lg" show-percent />

        <fieldset v-if="detail.variants.length" class="pdp__variants">
          <legend>{{ isBook ? 'Format' : 'Renk' }}: <b>{{ variant?.label }}</b></legend>
          <button
            v-for="v in detail.variants" :key="v.id" type="button" class="pdp__variant"
            :class="{ 'is-active': v.id === variantId }" :aria-pressed="v.id === variantId" :disabled="!v.inStock"
            @click="variantId = v.id"
          >{{ v.label }}<small v-if="!v.inStock"> (Tükendi)</small></button>
        </fieldset>

        <div class="pdp__buy">
          <QuantitySelector :qty="qty" :removable="false" @change="qty = $event" />
          <BaseButton size="lg" :disabled="soldOut" @click="buy">
            <BaseIcon name="cart" :size="18" /> {{ soldOut ? 'Tükendi' : 'Sepete Ekle' }}
          </BaseButton>
          <button type="button" class="pdp__fav" :class="{ 'is-on': isFav }" :aria-pressed="isFav" :aria-label="isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="toggleFavorite(product)">
            <BaseIcon :name="isFav ? 'heart' : 'heart-o'" :size="22" />
          </button>
        </div>
        <BaseButton v-if="!soldOut" variant="outline" block @click="buyNow">Hemen Al</BaseButton>

        <ul class="pdp__perks">
          <li><BaseIcon name="truck" :size="18" /> 1.500 TL ve üzeri alışverişlerde kargo bedava</li>
          <li><BaseIcon name="store" :size="18" /> Mağazadan teslim alma seçeneği</li>
          <li><BaseIcon name="box" :size="18" /> 14 gün içinde ücretsiz iade</li>
        </ul>
      </div>
    </div>

    <!-- Sekmeler: açıklama / ürün bilgileri -->
    <section class="pdp__tabs">
      <div class="pdp__tablist" role="tablist">
        <button type="button" role="tab" :aria-selected="tab === 'desc'" :class="{ 'is-active': tab === 'desc' }" @click="tab = 'desc'">Ürün Açıklaması</button>
        <button type="button" role="tab" :aria-selected="tab === 'info'" :class="{ 'is-active': tab === 'info' }" @click="tab = 'info'">Ürün Bilgileri</button>
      </div>
      <div class="pdp__panel" role="tabpanel">
        <p v-if="tab === 'desc'">{{ detail.description }}</p>
        <dl v-else class="pdp__specs">
          <div v-if="product.author"><dt>Yazar</dt><dd>{{ product.author }}</dd></div>
          <div><dt>{{ isBook ? 'Yayınevi' : 'Marka' }}</dt><dd>{{ product.publisher }}</dd></div>
          <div v-if="product.format"><dt>Format</dt><dd>{{ product.format }}</dd></div>
          <div v-if="product.lang"><dt>Dil</dt><dd>{{ product.lang }}</dd></div>
          <div v-if="product.year"><dt>Baskı Yılı</dt><dd>{{ product.year }}</dd></div>
          <div v-if="product.color"><dt>Renk</dt><dd>{{ product.color }}</dd></div>
          <div><dt>Ürün Kodu</dt><dd>{{ product.code }}</dd></div>
        </dl>
      </div>
    </section>

    <ProductReviews
      :summary="summary" :reviews="allReviews" :logged-in="auth.isLoggedIn" :submitting="submitting"
      @submit="submitReview" @login="ui.openLogin()"
    />

    <ProductCarousel
      v-if="similar?.length" title="Benzer Ürünler" :products="similar" :favorite-ids="favoriteIds"
      @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
    />
  </div>
</template>

<style scoped>
/* Ölçüler dr.com.tr ürün sayfasından esinlenildi: başlık 22px/700, fiyat 26px/700, bilgi sütunu ~580px */
.pdp { padding-bottom: 60px; }
.pdp__row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 580px); gap: 40px; margin-top: 10px; }
.pdp__info { display: flex; flex-direction: column; gap: 14px; }
.pdp__badges { display: flex; gap: 8px; }
.pdp__title { margin: 0; font-size: 22px; font-weight: 700; line-height: 1.4; color: var(--color-text); }
.pdp__meta { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0; font-size: 13px; color: #5e6a75; }
.pdp__meta a { color: var(--color-primary); }
.pdp__rating { align-self: flex-start; }
.pdp__variants { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; border: none; }
.pdp__variants legend { margin-bottom: 8px; font-size: 14px; color: var(--color-text); }
.pdp__variant { padding: 8px 14px; border: 1px solid #d5dde6; border-radius: 6px; background: #fff; font: inherit; font-size: 13px; color: var(--color-text); cursor: pointer; }
.pdp__variant.is-active { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); color: var(--color-primary); font-weight: 600; }
.pdp__variant:disabled { opacity: .5; cursor: not-allowed; text-decoration: line-through; }
.pdp__buy { display: flex; align-items: center; gap: 12px; }
.pdp__buy > :nth-child(2) { flex: 1; }
.pdp__fav { display: flex; align-items: center; justify-content: center; width: 47px; height: 47px; border: 1px solid #e6eaef; border-radius: 8px; background: #fff; color: var(--color-primary); cursor: pointer; }
.pdp__fav.is-on { color: var(--color-red, #e20714); }
.pdp__perks { margin: 4px 0 0; padding: 14px; list-style: none; display: grid; gap: 10px; border: 1px solid #e9e9f4; border-radius: 8px; background: #f9f9fa; font-size: 13px; }
.pdp__perks li { display: flex; align-items: center; gap: 10px; color: var(--color-text); }
.pdp__tabs { margin-top: 40px; }
.pdp__tablist { display: flex; gap: 30px; border-bottom: 1px solid #e6eaef; }
.pdp__tablist button { padding: 12px 0; border: none; border-bottom: 3px solid transparent; background: none; font: inherit; font-size: 18px; color: #5e6a75; cursor: pointer; }
.pdp__tablist button.is-active { border-bottom-color: var(--color-red, #e20714); font-weight: 700; color: var(--color-text); }
.pdp__panel { padding: 20px 0; font-size: 14px; line-height: 1.7; color: var(--color-text); }
.pdp__specs { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px 30px; margin: 0; }
.pdp__specs div { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #e6eaef; }
.pdp__specs dt { color: #5e6a75; }
.pdp__specs dd { margin: 0; font-weight: 600; }
@media (max-width: 1024px) { .pdp__row { grid-template-columns: 1fr 1fr; gap: 24px; } }
@media (max-width: 768px) { .pdp__row { grid-template-columns: 1fr; } }
</style>
