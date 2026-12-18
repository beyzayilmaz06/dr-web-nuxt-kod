<script setup>
// SAYFA: Kategori / alt kategori sayfası ve arama sonuçları (ikisi gerçek sitede aynı düzende).
// Adres (dosya tabanlı routing): pages/kategori/[category]/[[sub]].vue
//   /kategori/kitap/roman                  -> alt kategori ürün listesi
//   /kategori/kitap                        -> kategori vitrin sayfası (CategoryLanding)
//   /arama?q=sabahattin ali&kat=kitap      -> arama sonuçları (pages/arama.vue bu sayfayı kullanır)
// Veri: catalog store -> GET /api/listing (ürünler SUNUCUDA kategoriye/aramaya göre seçilir).
// Soldaki filtreler ve sıralama, gelen ürünler üzerinde tarayıcıda anlık çalışır (hızlı olsun diye).
import { ref, computed, watch } from 'vue'
import { useRoute, useAsyncData } from '#imports'
import Breadcrumb from '@/components/molecules/Breadcrumb.vue'
import FilterSidebar from '@/components/organisms/FilterSidebar.vue'
import ProductGrid from '@/components/organisms/ProductGrid.vue'
import BaseCheckbox from '@/components/atoms/BaseCheckbox.vue'
import CategoryLanding from '@/components/organisms/CategoryLanding.vue'
import CampaignsLanding from '@/components/organisms/CampaignsLanding.vue'
import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'

const route = useRoute()
const catalog = useCatalogStore()
const cart = useCartStore()

// Arama modu mu? (/arama adresi)
const isSearch = computed(() => route.path === '/arama')
const query = computed(() => String(route.query.q || '').trim())

// API'ye gidecek parametreler: adresten okunur
const params = computed(() => (isSearch.value
  ? { q: query.value, kat: String(route.query.kat || '') }
  : { category: String(route.params.category || ''), sub: String(route.params.sub || '') }))

// Veri çekme: adres değişince (watch) yeniden çeker; SSR'da sunucuda çekilir.
// Hata (ör. olmayan kategori 404) olursa sayfa "Kategori bulunamadı" yazar.
await useAsyncData(
  () => 'listing:' + JSON.stringify(params.value),
  () => catalog.fetchListing(params.value).catch(() => ({ mode: 'notFound' })),
  { watch: [params] }
)
// Yeni sayfanın verisi gelene kadar bir önceki liste ekranda kalsın (boş sayfa yanıp sönmesin)
let lastListing = { mode: 'loading' }
const listing = computed(() => {
  const l = catalog.getListing(params.value)
  if (l) lastListing = l
  return l || lastListing
})

const category = computed(() => listing.value.category || null)
const subSlug = computed(() => String(route.params.sub || ''))
const subLabel = computed(() => listing.value.subLabel || '')
const searchCats = computed(() => listing.value.searchCats || [])

// Filtreler (sol panel). Kitap kategorilerinde Yayınevi/Yazar/Format/Dil, diğerlerinde Marka.
const isBook = computed(() => (isSearch.value && !category.value) || (category.value?.id || 0) <= 4)
const emptyFilters = () => ({
  publishers: [], authors: [], formats: [], langs: [], years: [], colors: [], ratings: [],
  added: 0, min: '', max: '', priceRange: '',
  preOrder: false, loan: false, freeShipping: false, priceDrop: false, preRead: false
})
const filters = ref(emptyFilters())
const sort = ref('recommended')
const showSoldOut = ref(false)
const PAGE = 24
const shown = ref(PAGE)
// Kategori/alt kategori değişince filtreleri sıfırla
// Varsayılan sıralama gerçek sitedeki gibi "Çok Satanlar": ürünler D&R'daki çok satan sırasıyla gelir
const defaultSort = () => 'popular'
sort.value = defaultSort()
watch(() => route.fullPath, () => { filters.value = emptyFilters(); shown.value = PAGE; sort.value = defaultSort() })

// Listelenecek ürünler (sunucudan geldi; stok bilgisi de sunucuda eklendi)
const base = computed(() => listing.value.items || [])

// Sol paneldeki seçenekler ve adetleri: [{ name, count }]
const countBy = (key) => {
  const map = {}
  base.value.forEach((p) => { if (p[key]) map[p[key]] = (map[p[key]] || 0) + 1 })
  return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}
// Fiyat aralıkları gerçek sitedeki gibi; sadece ürün olanlar gösterilir
const PRICE_RANGES = [
  { id: '0-200', name: '0 TL - 200 TL' }, { id: '200-500', name: '200 TL - 500 TL' },
  { id: '500-1000', name: '500 TL - 1000 TL' }, { id: '1000-2000', name: '1000 TL - 2000 TL' },
  { id: '2000-', name: '2000 TL ve Üzeri' }
]
const ADDED = [7, 30, 90, 180]
const facets = computed(() => ({
  publishers: countBy('publisher'),
  authors: isBook.value ? countBy('author') : [],
  formats: isBook.value ? countBy('format') : [],
  langs: isBook.value ? countBy('lang') : [],
  years: isBook.value ? countBy('year').sort((a, b) => b.name - a.name).map((y) => ({ ...y, name: Number(y.name) })) : [],
  colors: isBook.value ? [] : countBy('color'),
  added: isBook.value ? ADDED.map((d) => ({ name: d, count: base.value.filter((p) => p.addedDays <= d).length })).filter((a) => a.count) : [],
  ratings: [5, 4, 3, 2, 1].map((r) => ({ name: r, count: base.value.filter((p) => p.rating === r).length })).filter((r) => r.count),
  prices: PRICE_RANGES.map((r) => ({ ...r, count: base.value.filter((p) => inRange(p.price, { min: '', max: '', priceRange: r.id })).length })).filter((r) => r.count)
}))

// 2) Filtreler + 3) sıralama
const inRange = (price, f) => {
  if (f.min !== '' && price < Number(f.min)) return false
  if (f.max !== '' && price > Number(f.max)) return false
  if (f.priceRange) {
    const [lo, hi] = f.priceRange.split('-').map((x) => (x === '' ? Infinity : Number(x)))
    if (price < lo || price >= hi) return false
  }
  return true
}
// Bulunan ürünlerin hepsi tükenmişse boş sayfa yerine onları göster
const allSoldOut = computed(() => base.value.length > 0 && base.value.every((p) => p.soldOut))
const has = (list, v) => !list.length || list.includes(v)
const results = computed(() => {
  const f = filters.value
  const list = base.value.filter((p) =>
    (showSoldOut.value || allSoldOut.value || !p.soldOut) &&
    has(f.publishers, p.publisher) && has(f.authors, p.author) &&
    has(f.formats, p.format) && has(f.langs, p.lang) && has(f.years, p.year) && has(f.colors, p.color) &&
    has(f.ratings, p.rating) && (!f.added || p.addedDays <= f.added) &&
    (!f.preOrder || p.preOrder) && (!f.loan || p.loan) && (!f.freeShipping || p.freeShipping) &&
    (!f.priceDrop || p.oldPrice) && (!f.preRead || p.preRead) &&
    inRange(p.price, f)
  )
  // popular: verideki sıra (D&R'ın çok satan sırası) korunur
  const by = {
    recommended: (a, b) => ((b.rating || 0) * 1000 + b.favCount) - ((a.rating || 0) * 1000 + a.favCount),
    newest: (a, b) => (a.addedDays - b.addedDays) || (b.id - a.id),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    reviews: (a, b) => (b.ratingCount || 0) - (a.ratingCount || 0)
  }[sort.value]
  return by ? [...list].sort(by) : list
})

const crumbs = computed(() => {
  if (isSearch.value) return [{ label: 'Ana sayfa', to: '/' }, { label: 'Arama Sonuçları' }]
  const list = [{ label: 'Ana sayfa', to: '/' }]
  if (category.value) list.push({ label: category.value.title, to: `/kategori/${category.value.slug}` })
  if (subLabel.value) list.push({ label: subLabel.value })
  return list
})
const pageTitle = computed(() => subLabel.value || category.value?.title || '')
</script>

<template>
  <div class="container cat">
    <CampaignsLanding v-if="listing.mode === 'campaigns'" :tiles="listing.campaigns" />
    <CategoryLanding v-else-if="listing.mode === 'landing'" :key="category.slug" :category="category" :landing="listing.landing" @add-to-cart="cart.add" />
    <div v-else-if="listing.mode === 'loading'" class="cat__loading">Yükleniyor...</div>
    <template v-else-if="listing.mode === 'list' || listing.mode === 'search'">
      <Breadcrumb :items="crumbs" />
      <div class="cat__layout">
        <FilterSidebar v-model="filters" :category="category" :search-cats="isSearch ? searchCats : null" :query="query" :active-sub="subSlug" :sub-label="subLabel" :is-book="isBook" :facets="facets" />

        <section class="cat__main">
          <!-- Başlık: 24px/600, altında 12px gri ürün sayısı -->
          <h1 v-if="isSearch" class="cat__title">"<span>{{ query }}</span>" için arama sonuçları</h1>
          <h1 v-else class="cat__title">{{ pageTitle }}</h1>
          <p class="cat__count">{{ results.length }} ürün listelenmektedir.</p>

          <!-- Sağda: Tükenen Ürünleri Göster + sıralama kutusu -->
          <div class="cat__tools">
            <BaseCheckbox class="cat__soldout" :checked="showSoldOut" @change="showSoldOut = $event">Tükenen Ürünleri Göster</BaseCheckbox>
            <div class="cat__sort">
              <select v-model="sort" aria-label="Sırala">
                <option value="recommended">Önerilen</option>
                <option value="popular">Çok Satanlar</option>
                <option value="newest">En Yeniler</option>
                <option value="price-asc">En Düşük Fiyat</option>
                <option value="price-desc">En Yüksek Fiyat</option>
                <option value="reviews">En Çok Yorum Alan</option>
              </select>
              <svg viewBox="0 0 55 32" width="10" height="6" aria-hidden="true"><path fill="currentColor" d="M54.9 4.4 27.4 30.6 0 4.4z" /></svg>
            </div>
          </div>

          <ProductGrid :products="results.slice(0, shown)" @add-to-cart="cart.add" />

          <button v-if="shown < results.length" class="cat__more" @click="shown += PAGE">Daha Fazla Ürün Göster</button>
        </section>
      </div>
    </template>

    <p v-else class="cat__404">Kategori bulunamadı. <RouterLink to="/">Ana sayfaya dön</RouterLink></p>
  </div>
</template>

<style scoped>
/* Ölçüler dr.com.tr kategori sayfasından (1846px ekranda): sol panel 220px + 20px boşluk,
   başlık 24px/600/36px, alt yazı 12px #5e6a75, sıralama 179x40 #e6edf4 zemin, 13px/600 lacivert. */
.cat { padding-bottom: 60px; }
.cat__layout { display: flex; align-items: flex-start; }
.cat__main { flex: 1; min-width: 0; }
.cat__title { margin: 0 0 4px; font-size: 24px; font-weight: 600; line-height: 36px; color: var(--color-text); }
.cat__count { margin: 0; font-size: 12px; line-height: 18px; color: #5e6a75; }
.cat__tools { display: flex; justify-content: flex-end; align-items: center; margin: 10px 0 29px; }
.cat__soldout { margin: 0 15px 0 0; }
.cat__sort { position: relative; color: var(--color-primary); }
.cat__sort select {
  appearance: none; -webkit-appearance: none;
  width: 179px; height: 40px; padding: 0 40px 0 30px;
  border: none; border-radius: 6px; background: #e6edf4;
  font-family: inherit; font-size: 13px; font-weight: 600; line-height: 19.5px; color: var(--color-primary);
  cursor: pointer; outline: none;
}
.cat__sort svg { position: absolute; right: 18px; top: 17px; pointer-events: none; }
.cat__more {
  display: block; margin: 30px auto 0; padding: 0 40px; height: 44px;
  border: 1px solid var(--color-primary); border-radius: 6px; background: #fff;
  color: var(--color-primary); font-family: inherit; font-size: 14px; font-weight: 600;
}
.cat__more:hover { background: var(--color-primary); color: #fff; }
.cat__404, .cat__loading { padding: 60px 0; text-align: center; }
@media (max-width: 900px) {
  .cat__layout { flex-direction: column; }
  .cat__tools { justify-content: space-between; }
}
</style>
