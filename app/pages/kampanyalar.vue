<script setup lang="ts">
// SAYFA: Güncel kampanyalar (/kampanyalar). Render: SSR. Veri: GET /api/campaigns
import CampaignGrid from '~/components/organisms/CampaignGrid.vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSeo } from '~/composables/useSeo'

const catalog = useCatalogStore()
const { data: campaigns, status, error } = await useAsyncData('campaigns', () => catalog.fetchCampaigns())

useSeo({ title: () => 'Güncel Kampanyalar', description: () => 'Kitap, kırtasiye, oyuncak ve elektronikte güncel indirimler ve kampanyalar.' })
</script>

<template>
  <div class="container camps">
    <Breadcrumb :items="[{ label: 'Ana sayfa', to: '/' }, { label: 'Kampanyalar' }]" />
    <h1>Güncel Kampanyalar</h1>
    <BaseSkeleton v-if="status === 'pending' && !campaigns" height="300px" />
    <BaseAlert v-else-if="error" type="error">Kampanyalar yüklenemedi.</BaseAlert>
    <p v-else-if="!campaigns?.length">Şu an aktif kampanya yok.</p>
    <CampaignGrid v-else :campaigns="campaigns" />
  </div>
</template>

<style scoped>
.camps { padding-bottom: 60px; }
.camps h1 { margin: 6px 0 20px; font-size: 26px; color: var(--color-text); }
</style>
