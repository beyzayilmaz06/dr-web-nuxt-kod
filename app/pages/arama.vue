<script setup lang="ts">
// SAYFA: Arama sonuçları (/arama?q=sabahattin+ali&kat=kitap). Render: SSR.
// Arama, filtre, sıralama ve sayfalama SUNUCUDA yapılır: GET /api/search?q=...
// Header'daki arama kutusu bu sayfaya yönlendirir (composables/useSiteSearch.ts).
import { computed } from 'vue'
import type { ProductQuery } from '#types'
import ListingTemplate from '~/components/templates/ListingTemplate.vue'
import { useProducts } from '~/composables/useProducts'
import { useCart } from '~/composables/useCart'
import { useSeo } from '~/composables/useSeo'

const route = useRoute()
const { addToCart, toggleFavorite, quickView, favorites } = useCart()

const q = computed(() => String(route.query.q ?? '').trim())
const kat = computed(() => String(route.query.kat ?? ''))
const base = computed<ProductQuery>(() => ({ q: q.value, kat: kat.value || undefined }))
const list = await useProducts(computed(() => '/search'), base, () => q.value.length > 0)

const favoriteIds = computed(() => favorites.items.map((p) => p.id))
const crumbs = [{ label: 'Ana sayfa', to: '/' }, { label: 'Arama Sonuçları' }]

useSeo({
  title: () => (q.value ? `"${q.value}" için arama sonuçları` : 'Arama'),
  description: () => `"${q.value}" araması için ${list.meta.value.total} ürün bulundu.`
})
useSeoMeta({ robots: 'noindex, follow' }) // arama sonuçları arama motorlarında listelenmesin
</script>

<template>
  <div v-if="!q" class="container search-empty">
    <h1>Ne aramıştınız?</h1>
    <p>Yukarıdaki arama kutusuna kitap, yazar, yayınevi ya da ürün adı yazın.</p>
  </div>
  <ListingTemplate
    v-else
    :crumbs="crumbs" title=""
    :items="list.items.value" :meta="list.meta.value" :facets="list.facets.value"
    :filters="list.filters.value" :sort="list.sort.value"
    :loading="list.status.value === 'pending'" :error="!!list.error.value" :favorite-ids="favoriteIds"
    :search-cats="list.searchCats.value ?? []" :query="q" :active-sub="kat"
    @update:filters="list.setFilters" @update:sort="list.setSort" @page="list.setPage"
    @clear="list.clearFilters" @retry="list.refresh()"
    @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
  >
    <template #header>
      <h1 class="search-title">"<span>{{ q }}</span>" için arama sonuçları</h1>
    </template>
  </ListingTemplate>
</template>

<style scoped>
.search-empty { padding: 60px 8px; text-align: center; }
.search-empty h1 { font-size: 24px; color: var(--color-text); }
.search-empty p { color: #5e6a75; }
.search-title { margin: 0 0 4px; font-size: 24px; font-weight: 600; line-height: 36px; color: var(--color-text); }
.search-title span { color: var(--color-primary); }
</style>
