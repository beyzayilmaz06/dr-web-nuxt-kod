<script setup lang="ts">
// SAYFA: Markalar ve yayınevleri listesi (/markalar). Render: SSR.
// Veri: GET /api/brands. Üstte arama kutusu ve marka/yayınevi sekmesi (tarayıcıda anlık filtre).
import { ref, computed } from 'vue'
import type { Brand } from '#types'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSeo } from '~/composables/useSeo'

const catalog = useCatalogStore()
const { data: brands, status, error } = await useAsyncData('brands', () => catalog.fetchBrands())

const search = ref('')
const type = ref<'all' | Brand['type']>('all')
const filtered = computed(() => (brands.value ?? []).filter((b) =>
  (type.value === 'all' || b.type === type.value) &&
  b.name.toLocaleLowerCase('tr').includes(search.value.trim().toLocaleLowerCase('tr'))
))
const tabs = [{ id: 'all', label: 'Tümü' }, { id: 'brand', label: 'Markalar' }, { id: 'publisher', label: 'Yayınevleri' }] as const

useSeo({ title: () => 'Markalar ve Yayınevleri', description: () => 'Mağazamızdaki markalar ve yayınevleri; her birinin ürünlerine tek tıkla ulaşın.' })
</script>

<template>
  <div class="container brands">
    <Breadcrumb :items="[{ label: 'Ana sayfa', to: '/' }, { label: 'Markalar' }]" />
    <h1>Markalar ve Yayınevleri</h1>
    <div class="brands__tools">
      <div class="brands__tabs" role="tablist">
        <button v-for="t in tabs" :key="t.id" type="button" role="tab" :aria-selected="type === t.id" :class="{ 'is-active': type === t.id }" @click="type = t.id">{{ t.label }}</button>
      </div>
      <BaseInput v-model="search" type="search" placeholder="Marka ara" class="brands__search" />
    </div>

    <div v-if="status === 'pending' && !brands" class="brands__grid">
      <BaseSkeleton v-for="i in 8" :key="i" height="120px" />
    </div>
    <BaseAlert v-else-if="error" type="error">Markalar yüklenemedi.</BaseAlert>
    <p v-else-if="!filtered.length" class="brands__empty">"{{ search }}" ile eşleşen marka yok.</p>
    <ul v-else class="brands__grid">
      <li v-for="b in filtered" :key="b.slug">
        <NuxtLink :to="`/marka/${b.slug}`" class="brand-card">
          <span class="brand-card__logo" :style="{ background: b.color }">{{ b.name }}</span>
          <span class="brand-card__info">
            <strong>{{ b.name }}</strong>
            <small>{{ b.type === 'publisher' ? 'Yayınevi' : 'Marka' }} · {{ b.productCount }} ürün</small>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.brands { padding-bottom: 60px; }
.brands h1 { margin: 6px 0 18px; font-size: 26px; color: var(--color-text); }
.brands__tools { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
.brands__tabs { display: flex; gap: 8px; }
.brands__tabs button { padding: 8px 16px; border: 1px solid #d5dde6; border-radius: 20px; background: #fff; font: inherit; font-size: 14px; cursor: pointer; }
.brands__tabs button.is-active { border-color: var(--color-primary); background: var(--color-primary); color: #fff; }
.brands__search { max-width: 280px; }
.brands__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 0; padding: 0; list-style: none; }
.brands__empty { padding: 30px 0; color: #5e6a75; }
.brand-card { display: flex; flex-direction: column; overflow: hidden; border: 1px solid #e6eaef; border-radius: 12px; color: var(--color-text); transition: box-shadow .15s; }
.brand-card:hover { box-shadow: 0 4px 16px rgb(0 0 0 / .08); }
.brand-card__logo { display: flex; align-items: center; justify-content: center; height: 90px; padding: 10px; color: #fff; font-size: 18px; font-weight: 800; text-align: center; }
.brand-card__info { display: grid; gap: 2px; padding: 12px; }
.brand-card__info small { color: #5e6a75; }
@media (max-width: 1024px) { .brands__grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 600px) { .brands__grid { grid-template-columns: repeat(2, 1fr); } }
</style>
