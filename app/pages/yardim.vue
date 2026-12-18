<script setup lang="ts">
// SAYFA: Yardım / Sık Sorulan Sorular (/yardim). Render: SSG (prerender) — içerik nadiren değişir.
// Veri: GET /api/faq (server-api/data/faq.json). Akordeon: soruya tıklayınca cevap açılır (details/summary).
import { ref, computed } from 'vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSeo } from '~/composables/useSeo'

const catalog = useCatalogStore()
const { data: groups, error } = await useAsyncData('faq', () => catalog.fetchFaq())

const search = ref('')
const filtered = computed(() => {
  const q = search.value.trim().toLocaleLowerCase('tr')
  return (groups.value ?? [])
    .map((g) => ({ ...g, items: g.items.filter((i) => !q || `${i.question} ${i.answer}`.toLocaleLowerCase('tr').includes(q)) }))
    .filter((g) => g.items.length)
})

useSeo({ title: () => 'Yardım ve Sık Sorulan Sorular', description: () => 'Sipariş, kargo, iade, ödeme ve üyelik hakkında sık sorulan sorular.' })
</script>

<template>
  <div class="container faq">
    <Breadcrumb :items="[{ label: 'Ana sayfa', to: '/' }, { label: 'Yardım' }]" />
    <h1>Size nasıl yardımcı olabiliriz?</h1>
    <BaseInput v-model="search" type="search" placeholder="Soru ara (ör. iade, kargo)" class="faq__search" aria-label="Soru ara" />

    <BaseAlert v-if="error" type="error">Sorular yüklenemedi.</BaseAlert>
    <p v-else-if="!filtered.length" class="faq__empty">"{{ search }}" ile ilgili soru bulunamadı. <NuxtLink to="/sayfa/iletisim">Bize yazın</NuxtLink>.</p>
    <section v-for="g in filtered" :key="g.title" class="faq__group">
      <h2>{{ g.title }}</h2>
      <details v-for="item in g.items" :key="item.question" class="faq__item">
        <summary>{{ item.question }}</summary>
        <p>{{ item.answer }}</p>
      </details>
    </section>

    <aside class="faq__contact">
      <strong>Cevabını bulamadın mı?</strong>
      <NuxtLink to="/sayfa/iletisim">İletişim formu</NuxtLink>
      <NuxtLink to="/sayfa/iade-ve-degisim">İade ve değişim</NuxtLink>
      <NuxtLink to="/hesabim/siparislerim">Sipariş takibi</NuxtLink>
    </aside>
  </div>
</template>

<style scoped>
.faq { max-width: 900px; padding-bottom: 60px; }
.faq h1 { margin: 6px 0 16px; font-size: 26px; color: var(--color-text); }
.faq__search { margin-bottom: 24px; }
.faq__empty { color: #5e6a75; }
.faq__empty a { color: var(--color-primary); }
.faq__group { margin-bottom: 26px; }
.faq__group h2 { margin: 0 0 10px; font-size: 18px; color: var(--color-primary); }
.faq__item { border-bottom: 1px solid #e6eaef; }
.faq__item summary { padding: 14px 4px; font-weight: 600; font-size: 15px; color: var(--color-text); cursor: pointer; list-style-position: inside; }
.faq__item p { margin: 0 0 14px; padding: 0 4px; font-size: 14px; line-height: 1.7; color: #4b5563; }
.faq__contact { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; margin-top: 30px; padding: 18px; border-radius: 12px; background: #f3f6fa; font-size: 14px; }
.faq__contact a { color: var(--color-primary); font-weight: 600; }
</style>
