<script setup lang="ts">
// SAYFA: Marka / yayınevi sayfası (/marka/samsung). Render: SSR. Dinamik rota: pages/marka/[slug].vue
// Veri: GET /api/brands/:slug (bilgi) + GET /api/brands/:slug/products (filtreli, sıralı, sayfalı ürünler)
import { computed } from 'vue'
import type { ProductQuery } from '#types'
import ListingTemplate from '~/components/templates/ListingTemplate.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useProducts } from '~/composables/useProducts'
import { useCart } from '~/composables/useCart'
import { useSeo } from '~/composables/useSeo'
import { toPageError } from '~/utils/errors'

const route = useRoute()
const catalog = useCatalogStore()
const { addToCart, toggleFavorite, quickView, favorites } = useCart()

const slug = computed(() => String(route.params.slug ?? ''))
const { data: brand, error } = await useAsyncData(() => `brand:${slug.value}`, () => catalog.fetchBrand(slug.value), { watch: [slug] })
if (error.value) throw toPageError(error.value, 'Marka bulunamadı')

const list = await useProducts(computed(() => `/brands/${slug.value}/products`), computed<ProductQuery>(() => ({})))
const favoriteIds = computed(() => favorites.items.map((p) => p.id))
const crumbs = computed(() => [{ label: 'Ana sayfa', to: '/' }, { label: 'Markalar', to: '/markalar' }, { label: brand.value?.name ?? '' }])

useSeo({
  title: () => brand.value?.name ?? 'Marka',
  description: () => brand.value?.description ?? ''
})
</script>

<template>
  <ListingTemplate
    v-if="brand"
    :crumbs="crumbs" :title="brand.name"
    :items="list.items.value" :meta="list.meta.value" :facets="list.facets.value"
    :filters="list.filters.value" :sort="list.sort.value"
    :loading="list.status.value === 'pending'" :error="!!list.error.value" :favorite-ids="favoriteIds"
    @update:filters="list.setFilters" @update:sort="list.setSort" @page="list.setPage"
    @clear="list.clearFilters" @retry="list.refresh()"
    @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
  >
    <template #header>
      <div class="brand-head" :style="{ '--brand': brand.color }">
        <span class="brand-head__logo">{{ brand.name }}</span>
        <div>
          <h1>{{ brand.name }}</h1>
          <p>{{ brand.description }}</p>
        </div>
      </div>
    </template>
  </ListingTemplate>
</template>

<style scoped>
.brand-head { display: flex; align-items: center; gap: 18px; margin-bottom: 10px; padding: 16px; border-radius: 12px; background: #f3f6fa; }
.brand-head__logo { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 120px; height: 70px; padding: 6px; border-radius: 8px; background: var(--brand); color: #fff; font-weight: 800; text-align: center; }
.brand-head h1 { margin: 0; font-size: 24px; color: var(--color-text); }
.brand-head p { margin: 4px 0 0; font-size: 14px; color: #5e6a75; }
</style>
