<script setup lang="ts">
// SAYFA: Siparişlerim (/hesabim/siparislerim). Firestore "orders" koleksiyonundan, sadece bu kullanıcının siparişleri.
import { ref, onMounted } from 'vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import { useAccountStore } from '~/stores/account'
import { formatPrice, formatDate } from '~/utils/format'
import { ORDER_STATUS } from '~/utils/orders'

useSeoMeta({ title: 'Siparişlerim' })

const account = useAccountStore()
const loading = ref(true)
const error = ref('')
async function load () {
  loading.value = true
  error.value = ''
  try { await account.loadOrders() } catch { error.value = 'Siparişler yüklenemedi.' } finally { loading.value = false }
}
onMounted(load)
</script>

<template>
  <div class="orders">
    <h1>Siparişlerim</h1>
    <div v-if="loading" class="orders__state"><BaseSpinner /> Yükleniyor...</div>
    <div v-else-if="error" class="orders__state"><BaseAlert type="error">{{ error }}</BaseAlert><BaseButton @click="load">Tekrar Dene</BaseButton></div>
    <div v-else-if="!account.orders.length" class="orders__empty">
      <p>Henüz siparişiniz yok.</p>
      <BaseButton @click="navigateTo('/')">Alışverişe Başla</BaseButton>
    </div>
    <ul v-else class="orders__list">
      <li v-for="o in account.orders" :key="o.id">
        <NuxtLink :to="`/hesabim/siparislerim/${o.id}`" class="order-row">
          <span><small>Sipariş No</small><b>{{ o.number }}</b></span>
          <span><small>Tarih</small>{{ formatDate(o.createdAt) }}</span>
          <span><small>Ürün</small>{{ o.items.reduce((n, i) => n + i.qty, 0) }} adet</span>
          <span><small>Tutar</small><b>{{ formatPrice(o.total) }}</b></span>
          <BaseBadge :variant="ORDER_STATUS[o.status].variant">{{ ORDER_STATUS[o.status].label }}</BaseBadge>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.orders h1 { margin: 0 0 16px; font-size: 22px; color: var(--color-text); }
.orders__state { display: flex; align-items: center; gap: 10px; padding: 30px 0; color: #5e6a75; }
.orders__empty { padding: 30px; border-radius: 12px; background: #f3f6fa; text-align: center; }
.orders__list { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.order-row { display: grid; grid-template-columns: 1.3fr 1.2fr .8fr 1fr auto; align-items: center; gap: 12px; padding: 16px; border: 1px solid #e6eaef; border-radius: 12px; font-size: 14px; color: var(--color-text); }
.order-row:hover { border-color: var(--color-primary); }
.order-row small { display: block; font-size: 11px; color: #5e6a75; }
@media (max-width: 768px) { .order-row { grid-template-columns: 1fr 1fr; } }
</style>
