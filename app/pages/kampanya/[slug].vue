<script setup lang="ts">
// SAYFA: Kampanya detay (/kampanya/indirimli-urunler). Render: SSR. Dinamik rota: pages/kampanya/[slug].vue
// Veri: GET /api/campaigns/:slug + GET /api/campaigns/:slug/products (filtreli, sıralı, sayfalı)
import { computed } from 'vue'
import type { ProductQuery } from '#types'
import ListingTemplate from '~/components/templates/ListingTemplate.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useProducts } from '~/composables/useProducts'
import { useCart } from '~/composables/useCart'
import { useSeo } from '~/composables/useSeo'
import { formatDate } from '~/utils/format'
import { toPageError } from '~/utils/errors'

const route = useRoute()
const catalog = useCatalogStore()
const { addToCart, toggleFavorite, quickView, favorites } = useCart()

const slug = computed(() => String(route.params.slug ?? ''))
const { data: campaign, error } = await useAsyncData(() => `campaign:${slug.value}`, () => catalog.fetchCampaign(slug.value), { watch: [slug] })
if (error.value) throw toPageError(error.value, 'Kampanya bulunamadı')

const list = await useProducts(computed(() => `/campaigns/${slug.value}/products`), computed<ProductQuery>(() => ({})))
const favoriteIds = computed(() => favorites.items.map((p) => p.id))
const crumbs = computed(() => [{ label: 'Ana sayfa', to: '/' }, { label: 'Kampanyalar', to: '/kampanyalar' }, { label: campaign.value?.title ?? '' }])

useSeo({
  title: () => campaign.value?.title ?? 'Kampanya',
  description: () => campaign.value?.subtitle ?? ''
})
</script>

<template>
  <ListingTemplate
    v-if="campaign"
    :crumbs="crumbs" :title="campaign.title"
    :items="list.items.value" :meta="list.meta.value" :facets="list.facets.value"
    :filters="list.filters.value" :sort="list.sort.value"
    :loading="list.status.value === 'pending'" :error="!!list.error.value" :favorite-ids="favoriteIds"
    @update:filters="list.setFilters" @update:sort="list.setSort" @page="list.setPage"
    @clear="list.clearFilters" @retry="list.refresh()"
    @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView"
  >
    <template #header>
      <div class="camp-head" :style="{ background: campaign.color }">
        <h1>{{ campaign.title }}</h1>
        <p>{{ campaign.subtitle }}</p>
        <small>Son gün: {{ formatDate(campaign.endsAt) }}</small>
      </div>
    </template>
  </ListingTemplate>
</template>

<style scoped>
.camp-head { margin-bottom: 10px; padding: 22px 24px; border-radius: 12px; color: #fff; }
.camp-head h1 { margin: 0; font-size: 26px; }
.camp-head p { margin: 6px 0; font-size: 15px; opacity: .95; }
.camp-head small { font-size: 12px; opacity: .85; }
</style>
