<script setup lang="ts">
// Template: Ürün listeleme sayfalarının ortak iskeleti (kategori, arama, marka, kampanya).
// Solda filtre paneli, sağda başlık + sıralama + ürün ızgarası + sayfalama.
// Küçük ekranda filtre paneli gizlenir, "Filtrele" butonu mobil filtre çekmecesini açar.
// Template veri ÇEKMEZ: her şey props ile gelir, kullanıcı işlemleri emit ile sayfaya gider.
import { ref, computed } from 'vue'
import type { Category, ListingFacets, PageMeta, Product, ProductFilters, SortKey } from '#types'
import type { Crumb } from '~/components/molecules/Breadcrumb.vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseSelect from '~/components/atoms/BaseSelect.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import FilterSidebar from '~/components/organisms/FilterSidebar.vue'
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import MobileFilterDrawer from '~/components/organisms/MobileFilterDrawer.vue'

const props = withDefaults(defineProps<{
  crumbs: Crumb[]
  title: string
  items: Product[]
  meta: PageMeta
  facets: ListingFacets
  filters: ProductFilters
  sort: SortKey
  loading?: boolean
  error?: boolean
  favoriteIds?: number[]
  // Filtre panelinin üst kısmı (kategori ağacı / arama kategorileri)
  category?: Category | null
  searchCats?: { slug: string; title: string; count: number }[] | null
  query?: string
  activeSub?: string
  subLabel?: string
}>(), { loading: false, error: false, favoriteIds: () => [], category: null, searchCats: null, query: '', activeSub: '', subLabel: '' })

const emit = defineEmits<{
  'update:filters': [value: ProductFilters]
  'update:sort': [value: SortKey]
  page: [page: number]
  clear: []
  retry: []
  'add-to-cart': [product: Product]
  'toggle-favorite': [product: Product]
  'quick-view': [product: Product]
}>()

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Çok Satanlar' },
  { value: 'recommended', label: 'Önerilen' },
  { value: 'newest', label: 'En Yeniler' },
  { value: 'price-asc', label: 'En Düşük Fiyat' },
  { value: 'price-desc', label: 'En Yüksek Fiyat' },
  { value: 'reviews', label: 'En Çok Yorum Alan' }
]
const sortModel = computed({
  get: () => props.sort,
  set: (v: string) => emit('update:sort', v as SortKey)
})
const updateFilters = (f: ProductFilters) => emit('update:filters', f)
const toggleSoldOut = (v: boolean) => emit('update:filters', { ...props.filters, showSoldOut: v })

// Mobil filtre çekmecesi (sadece bu template'in görünüm durumu, store gerekmez)
const mobileFilter = ref(false)
</script>

<template>
  <div class="container listing">
    <Breadcrumb :items="crumbs" />
    <div class="listing__layout">
      <!-- Masaüstü: sol panel -->
      <div class="listing__side">
        <FilterSidebar
          :model-value="filters" :facets="facets" :category="category" :search-cats="searchCats"
          :query="query" :active-sub="activeSub" :sub-label="subLabel" @update:model-value="updateFilters"
        />
      </div>

      <section class="listing__main" :aria-busy="loading">
        <slot name="header">
          <h1 class="listing__title">{{ title }}</h1>
        </slot>
        <p class="listing__count">{{ meta.total }} ürün listelenmektedir.</p>

        <div class="listing__tools">
          <BaseButton class="listing__filter-btn" variant="outline" size="sm" @click="mobileFilter = true">
            <BaseIcon name="filter" :size="16" /> Filtrele
          </BaseButton>
          <BaseCheckbox class="listing__soldout" :checked="filters.showSoldOut" @change="toggleSoldOut">Tükenen Ürünleri Göster</BaseCheckbox>
          <div class="listing__sort">
            <BaseSelect v-model="sortModel" variant="sort" :options="SORT_OPTIONS" aria-label="Sırala" />
          </div>
        </div>

        <!-- Hata durumu -->
        <div v-if="error" class="listing__state">
          <BaseAlert type="error">Ürünler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.</BaseAlert>
          <BaseButton @click="emit('retry')">Tekrar Dene</BaseButton>
        </div>
        <template v-else>
          <!-- Yükleniyor (iskelet) ve boş durumu ProductGrid gösterir -->
          <ProductGrid
            :products="items" :loading="loading && !items.length" :favorite-ids="favoriteIds"
            @add-to-cart="emit('add-to-cart', $event)" @toggle-favorite="emit('toggle-favorite', $event)" @quick-view="emit('quick-view', $event)"
          />
          <p v-if="!loading && !items.length" class="listing__clear">
            <BaseButton variant="outline" @click="emit('clear')">Filtreleri Temizle</BaseButton>
          </p>
          <Pagination v-if="meta.totalPages > 1" :page="meta.page" :total-pages="meta.totalPages" @change="emit('page', $event)" />
        </template>
      </section>
    </div>

    <!-- Mobil: filtre çekmecesi -->
    <MobileFilterDrawer :open="mobileFilter" :result-count="meta.total" @close="mobileFilter = false" @clear="emit('clear')">
      <FilterSidebar
        :model-value="filters" :facets="facets" :category="category" :search-cats="searchCats"
        :query="query" :active-sub="activeSub" :sub-label="subLabel" @update:model-value="updateFilters"
      />
    </MobileFilterDrawer>
  </div>
</template>

<style scoped>
/* Ölçüler dr.com.tr kategori sayfasından: sol panel 220px + 20px boşluk,
   başlık 24px/600/36px, alt yazı 12px #5e6a75, sıralama 179x40 #e6edf4 zemin. */
.listing { padding-bottom: 60px; }
.listing__layout { display: flex; align-items: flex-start; }
.listing__main { flex: 1; min-width: 0; }
.listing__title { margin: 0 0 4px; font-size: 24px; font-weight: 600; line-height: 36px; color: var(--color-text); }
.listing__count { margin: 0; font-size: 12px; line-height: 18px; color: #5e6a75; }
.listing__tools { display: flex; justify-content: flex-end; align-items: center; gap: 15px; margin: 10px 0 29px; }
.listing__soldout { margin: 0; }
.listing__sort { width: 179px; }
.listing__filter-btn { display: none; margin-right: auto; }
.listing__state { display: grid; justify-items: start; gap: 12px; padding: 20px 0; }
.listing__clear { display: flex; justify-content: center; margin: 0; }
/* Tablet ve mobil: sol panel gizlenir, Filtrele butonu çıkar */
@media (max-width: 1024px) {
  .listing__side { display: none; }
  .listing__filter-btn { display: inline-flex; }
}
@media (max-width: 600px) {
  .listing__tools { flex-wrap: wrap; }
  .listing__soldout { order: 3; width: 100%; }
  .listing__sort { width: auto; flex: 1; }
}
</style>
