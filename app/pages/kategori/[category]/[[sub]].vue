<script setup lang="ts">
// SAYFA: Kategori ve alt kategori. Render: SSR.
// Dinamik rota (dosya adı): pages/kategori/[category]/[[sub]].vue
//   /kategori/kitap          -> kategori vitrin sayfası (CategoryLanding)
//   /kategori/kitap/roman    -> filtreli, sıralı, sayfalı ürün listesi (ListingTemplate)
// [[sub]] çift köşeli parantez = isteğe bağlı parametre.
// Veri: GET /api/listing (sayfa türü + başlık) ve GET /api/products (filtre/sıralama/sayfalama SUNUCUDA).
import { computed } from 'vue'
import type { ProductQuery } from '#types'
import ListingTemplate from '~/components/templates/ListingTemplate.vue'
import CategoryLanding from '~/components/organisms/CategoryLanding.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useProducts } from '~/composables/useProducts'
import { useCart } from '~/composables/useCart'
import { useSeo } from '~/composables/useSeo'
import { toPageError } from '~/utils/errors'

const route = useRoute()
const catalog = useCatalogStore()
const { addToCart, toggleFavorite, quickView, favorites } = useCart()

const categorySlug = computed(() => String(route.params.category ?? ''))
const subSlug = computed(() => String(route.params.sub ?? ''))

// 1) Sayfa bilgisi: vitrin mi liste mi, kategori adı, alt kategori adı. Olmayan kategori -> 404 sayfası
const { data: info, error: infoError } = await useAsyncData(
  () => `listing:${categorySlug.value}/${subSlug.value}`,
  () => catalog.fetchListingMeta({ category: categorySlug.value, sub: subSlug.value || undefined }),
  { watch: [categorySlug, subSlug] }
)
if (infoError.value) throw toPageError(infoError.value, 'Kategori bulunamadı')

const isLanding = computed(() => info.value?.mode === 'landing')
const category = computed(() => info.value?.category ?? null)

// 2) Ürün listesi (vitrin sayfasında istek atılmaz)
const base = computed<ProductQuery>(() => ({ category: categorySlug.value, sub: subSlug.value || undefined }))
const list = await useProducts(computed(() => '/products'), base, () => !isLanding.value)

const favoriteIds = computed(() => favorites.items.map((p) => p.id))
const title = computed(() => info.value?.subLabel || category.value?.title || '')
const crumbs = computed(() => {
  const items: { label: string; to?: string }[] = [{ label: 'Ana sayfa', to: '/' }]
  if (category.value) items.push({ label: category.value.title, to: `/kategori/${category.value.slug}` })
  if (info.value?.subLabel) items.push({ label: info.value.subLabel })
  return items
})

useSeo({
  title: () => title.value,
  description: () => `${title.value} ürünleri: ${list.meta.value.total || 'yüzlerce'} ürün, filtreleme ve kampanyalı fiyatlar.`
})
</script>

<template>
  <div>
    <div v-if="isLanding && category && info?.landing" class="container">
      <CategoryLanding
        :key="category.slug" :category="category" :landing="info.landing" :favorite-ids="favoriteIds"
        @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
      />
    </div>
    <ListingTemplate
      v-else
      :crumbs="crumbs" :title="title"
      :items="list.items.value" :meta="list.meta.value" :facets="list.facets.value"
      :filters="list.filters.value" :sort="list.sort.value"
      :loading="list.status.value === 'pending'" :error="!!list.error.value" :favorite-ids="favoriteIds"
      :category="category" :active-sub="subSlug" :sub-label="info?.subLabel"
      @update:filters="list.setFilters" @update:sort="list.setSort" @page="list.setPage"
      @clear="list.clearFilters" @retry="list.refresh()"
      @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
    />
  </div>
</template>
