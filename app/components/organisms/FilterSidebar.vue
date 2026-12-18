<script setup>
// Organizma: Kategori sayfasının sol filtre paneli (gerçek sitedeki sırayla).
// Kitaplarda: Tüm Kategoriler > Yayınevi > Yazar > Format Tipi > Dil > İlk Baskı Tarihi > Yeni Eklenenler > Ürün Puanı > Fiyat > işaretler
// Diğerlerinde: Tüm Kategoriler > Marka > Renk > Ürün Puanı > Fiyat > işaretler
// Genişlik 220px, sağında 20px boşluk. Seçimler v-model ile sayfaya gider.
import { ref, computed } from 'vue'
import FilterGroup from '@/components/molecules/FilterGroup.vue'
import BaseCheckbox from '@/components/atoms/BaseCheckbox.vue'

const props = defineProps({
  category: { type: Object, default: null },    // categories.json'daki kategori (aramada boş olabilir)
  searchCats: { type: Array, default: null },    // aramada: [{ slug, title, count }]
  query: { type: String, default: '' },
  activeSub: { type: String, default: '' },
  subLabel: { type: String, default: '' },
  isBook: { type: Boolean, default: true },
  facets: { type: Object, required: true },     // { publishers, authors, formats, langs, years, colors, added, ratings, prices }
  modelValue: { type: Object, required: true }  // seçili filtreler
})
const emit = defineEmits(['update:modelValue'])

// Ana kategori sayfasındaki ağaç: menüdeki tüm alt kategoriler (tekrarsız)
const rootSubs = computed(() => {
  const seen = new Set()
  return (props.category?.columns || []).flatMap((c) => c.links).filter((l) => !seen.has(l.slug) && seen.add(l.slug))
})

// Bir alanı değiştirip yeni filtre nesnesini yukarı gönder
const set = (key, value) => emit('update:modelValue', { ...props.modelValue, [key]: value })
const toggle = (key, name) => {
  const list = props.modelValue[key]
  set(key, list.includes(name) ? list.filter((x) => x !== name) : [...list, name])
}

// "Yayınevi Ara" / "Yazar Ara" kutuları
const pubSearch = ref('')
const authorSearch = ref('')
const match = (list, q) => list.filter((x) => x.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))
const pubs = computed(() => match(props.facets.publishers, pubSearch.value))
const authors = computed(() => match(props.facets.authors, authorSearch.value))

// Gerçek sitedeki "Yeni Eklenenler" seçenekleri (gün sayısı)
const addedLabels = { 7: 'Son 1 Hafta', 30: 'Son 30 Gün', 90: 'Son 3 Ay', 180: 'Son 6 Ay' }
// Hazır fiyat aralığı seçilince elle yazılan min-max temizlenir
const pickRange = (r) => {
  const same = props.modelValue.priceRange === r.id
  emit('update:modelValue', { ...props.modelValue, priceRange: same ? '' : r.id, min: '', max: '' })
}
// Min-max kutuları: büyüteç butonu ya da Enter ile uygulanır
const minInput = ref(null)
const maxInput = ref(null)
const applyPrice = () => emit('update:modelValue', { ...props.modelValue, min: minInput.value.value, max: maxInput.value.value, priceRange: '' })
// Başlıksız son grup: işaretler (gerçek sitede fiyatın altında)
const flags = computed(() => [
  { key: 'preOrder', label: 'Ön Siparişli Ürünler' },
  { key: 'loan', label: 'Kredili Ürünler' },
  { key: 'freeShipping', label: 'Kargo Bedava Ürünler' },
  { key: 'priceDrop', label: 'Son 10 Günde Fiyatı Düşenler' },
  ...(props.isBook ? [{ key: 'preRead', label: 'Ön Okumalı Kitaplar' }] : [])
])
</script>

<template>
  <aside class="filters">
    <!-- Arama sonuçlarında: sonuç bulunan kategoriler -->
    <FilterGroup v-if="searchCats" title="Tüm Kategoriler" :collapsible="false">
      <RouterLink :to="{ path: '/arama', query: { q: query } }" class="filters__cat" :class="{ 'is-active': !category }">Tüm Sonuçlar</RouterLink>
      <RouterLink
        v-for="c in searchCats" :key="c.slug"
        :to="{ path: '/arama', query: { q: query, kat: c.slug } }"
        class="filters__cat filters__cat--sub"
        :class="{ 'is-active': category && category.slug === c.slug }"
      >{{ c.title }} <small>({{ c.count }})</small></RouterLink>
    </FilterGroup>

    <!-- Kategori sayfasında: "Tüm Kategoriler" de bir bağlantı; altında ana kategori ve bu alt kategori (10px girinti) -->
    <div v-else class="filters__tree">
      <RouterLink :to="`/kategori/${category.slug}`" class="filters__all">Tüm Kategoriler</RouterLink>
      <RouterLink :to="`/kategori/${category.slug}`" class="filters__cat">{{ category.title }}</RouterLink>
      <RouterLink v-if="subLabel" :to="`/kategori/${category.slug}/${activeSub}`" class="filters__cat filters__cat--sub is-active">{{ subLabel }}</RouterLink>
      <!-- Ana kategori sayfasında (alt kategori seçili değilken) alt kategoriler listelenir -->
      <template v-else>
        <RouterLink v-for="l in rootSubs" :key="l.slug" :to="`/kategori/${category.slug}/${l.slug}`" class="filters__cat filters__cat--sub">{{ l.label }}</RouterLink>
      </template>
    </div>

    <FilterGroup v-if="facets.publishers.length" :title="isBook ? 'Yayınevi' : 'Marka'" v-model:search="pubSearch" :search-placeholder="isBook ? 'Yayınevi Ara' : 'Marka Ara'">
      <BaseCheckbox v-for="p in pubs" :key="p.name" :count="p.count" :checked="modelValue.publishers.includes(p.name)" @change="toggle('publishers', p.name)">{{ p.name }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.authors.length" title="Yazar" v-model:search="authorSearch" search-placeholder="Yazar Ara">
      <BaseCheckbox v-for="a in authors" :key="a.name" :count="a.count" :checked="modelValue.authors.includes(a.name)" @change="toggle('authors', a.name)">{{ a.name }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.formats.length" title="Format Tipi">
      <BaseCheckbox v-for="f in facets.formats" :key="f.name" :count="f.count" :checked="modelValue.formats.includes(f.name)" @change="toggle('formats', f.name)">{{ f.name }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.langs.length" title="Dil">
      <BaseCheckbox v-for="l in facets.langs" :key="l.name" :count="l.count" :checked="modelValue.langs.includes(l.name)" @change="toggle('langs', l.name)">{{ l.name }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.years.length" title="İlk Baskı Tarihi">
      <BaseCheckbox v-for="y in facets.years" :key="y.name" :count="y.count" :checked="modelValue.years.includes(y.name)" @change="toggle('years', y.name)">{{ y.name }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.colors.length" title="Renk">
      <BaseCheckbox v-for="c in facets.colors" :key="c.name" :count="c.count" :checked="modelValue.colors.includes(c.name)" @change="toggle('colors', c.name)">{{ c.name }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.added.length" title="Yeni Eklenenler" :scroll="false">
      <BaseCheckbox
        v-for="a in facets.added" :key="a.name" type="radio" :count="a.count"
        :checked="modelValue.added === a.name" @change="set('added', modelValue.added === a.name ? 0 : a.name)"
      >{{ addedLabels[a.name] }}</BaseCheckbox>
    </FilterGroup>

    <FilterGroup v-if="facets.ratings.length" title="Ürün Puanı" :scroll="false">
      <BaseCheckbox v-for="r in facets.ratings" :key="r.name" :count="r.count" :checked="modelValue.ratings.includes(r.name)" @change="toggle('ratings', r.name)">
        <span class="filters__stars" :aria-label="`${r.name} yıldız`"><span v-for="i in 5" :key="i" :class="{ on: i <= r.name }">★</span></span>
      </BaseCheckbox>
    </FilterGroup>

    <FilterGroup title="Fiyat" :scroll="false">
      <form class="filters__price" @submit.prevent="applyPrice">
        <input ref="minInput" type="number" min="0" placeholder="min" :value="modelValue.min" />
        <span>-</span>
        <input ref="maxInput" type="number" min="0" placeholder="max" :value="modelValue.max" />
        <button type="submit" aria-label="Fiyatı uygula">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2" /><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </form>
      <BaseCheckbox v-for="r in facets.prices" :key="r.id" type="radio" :count="r.count" :checked="modelValue.priceRange === r.id" @change="pickRange(r)">{{ r.name }}</BaseCheckbox>
    </FilterGroup>

    <div class="filters__flags">
      <BaseCheckbox v-for="f in flags" :key="f.key" :checked="modelValue[f.key]" @change="set(f.key, $event)">{{ f.label }}</BaseCheckbox>
    </div>
  </aside>
</template>

<style scoped>
/* Ölçüler dr.com.tr'den: "Tüm Kategoriler" 16px/600, kategori ağacı 14px/500, girinti 10px */
.filters { width: 220px; flex-shrink: 0; margin-right: 20px; }
.filters__tree { padding: 15px 0 10px; }
.filters__all { display: block; margin-bottom: 6px; font-size: 16px; font-weight: 600; line-height: 24px; color: var(--color-text); }
.filters__cat { display: block; font-size: 14px; font-weight: 500; line-height: 30px; color: var(--color-text); }
.filters__cat--sub { padding-left: 10px; }
.filters__cat small { font-size: 12px; font-weight: 400; }
.filters__all:hover, .filters__cat:hover, .filters__cat.is-active { color: var(--color-primary); }
.filters__cat.is-active { font-weight: 700; }
.filters__price { display: flex; align-items: center; gap: 6px; margin-bottom: 15px; }
.filters__price span { color: var(--color-text); }
.filters__price input {
  width: 70px; height: 42px; padding: 1px 10px; border: none; border-radius: 6px;
  background: #f3f6fa; font-family: inherit; font-size: 14px; outline: none;
}
.filters__price input::placeholder { color: var(--color-primary); }
.filters__price button {
  display: flex; align-items: center; justify-content: center; width: 42px; height: 42px; margin-left: auto;
  border: none; border-radius: 6px; background: #f3f6fa; color: var(--color-primary); cursor: pointer;
}
.filters__stars { font-size: 16px; letter-spacing: 1px; color: #d6d6d6; }
.filters__stars .on { color: #ffc107; }
.filters__flags { padding: 15px 0; }
@media (max-width: 900px) { .filters { width: 100%; margin-right: 0; } }
</style>
