<script setup lang="ts">
// SAYFA: Sipariş detayı (/hesabim/siparislerim/:id). İç içe dinamik rota.
import { ref, computed, onMounted } from 'vue'
import type { Order } from '#types'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import { useAccountStore } from '~/stores/account'
import { formatPrice, formatDate } from '~/utils/format'
import { ORDER_STATUS, ORDER_STEPS } from '~/utils/orders'

const route = useRoute()
const account = useAccountStore()
const order = ref<Order | null>(null)
const loading = ref(true)
onMounted(async () => {
  try { order.value = await account.getOrder(String(route.params.id)) } catch { order.value = null } finally { loading.value = false }
})
useSeoMeta({ title: () => (order.value ? `Sipariş ${order.value.number}` : 'Sipariş Detayı') })
const stepIndex = computed(() => (order.value ? ORDER_STEPS.indexOf(order.value.status) : -1))
</script>

<template>
  <div class="od">
    <NuxtLink to="/hesabim/siparislerim" class="od__back">‹ Siparişlerim</NuxtLink>
    <div v-if="loading" class="od__state"><BaseSpinner /> Yükleniyor...</div>
    <BaseAlert v-else-if="!order" type="error">Sipariş bulunamadı.</BaseAlert>
    <template v-else>
      <header class="od__head">
        <h1>Sipariş {{ order.number }}</h1>
        <BaseBadge :variant="ORDER_STATUS[order.status].variant">{{ ORDER_STATUS[order.status].label }}</BaseBadge>
      </header>
      <p class="od__date">{{ formatDate(order.createdAt) }}</p>

      <ol v-if="order.status !== 'cancelled'" class="od__track">
        <li v-for="(s, i) in ORDER_STEPS" :key="s" :class="{ 'is-done': i <= stepIndex }">{{ ORDER_STATUS[s].label }}</li>
      </ol>

      <table class="od__items">
        <thead><tr><th>Ürün</th><th>Adet</th><th>Fiyat</th><th>Toplam</th></tr></thead>
        <tbody>
          <tr v-for="i in order.items" :key="i.productId + (i.variant ?? '')">
            <td><NuxtLink :to="`/urun/${i.productId}`">{{ i.title }}</NuxtLink><small v-if="i.variant"> ({{ i.variant }})</small></td>
            <td>{{ i.qty }}</td>
            <td>{{ formatPrice(i.price) }}</td>
            <td>{{ formatPrice(i.price * i.qty) }}</td>
          </tr>
        </tbody>
      </table>

      <div class="od__cols">
        <section>
          <h2>Teslimat Adresi</h2>
          <p>{{ order.address.name }} {{ order.address.surname }}<br>{{ order.address.line }}<br>{{ order.address.district }} / {{ order.address.city }}<br>{{ order.address.phone }}</p>
        </section>
        <section>
          <h2>Ödeme Özeti</h2>
          <dl>
            <div><dt>Ürünler</dt><dd>{{ formatPrice(order.subtotal) }}</dd></div>
            <div v-if="order.discount"><dt>İndirim</dt><dd>-{{ formatPrice(order.discount) }}</dd></div>
            <div><dt>Kargo ({{ order.shipping.title }})</dt><dd>{{ order.shippingPrice ? formatPrice(order.shippingPrice) : 'Bedava' }}</dd></div>
            <div class="od__total"><dt>Toplam</dt><dd>{{ formatPrice(order.total) }}</dd></div>
          </dl>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.od__back { font-size: 14px; color: var(--color-primary); }
.od__state { display: flex; gap: 10px; padding: 30px 0; color: #5e6a75; }
.od__head { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
.od__head h1 { margin: 0; font-size: 22px; color: var(--color-text); }
.od__date { margin: 4px 0 18px; font-size: 13px; color: #5e6a75; }
.od__track { display: flex; margin: 0 0 24px; padding: 0; list-style: none; counter-reset: s; }
.od__track li { flex: 1; position: relative; padding-top: 30px; font-size: 13px; text-align: center; color: #9aa4ae; }
.od__track li::before { counter-increment: s; content: counter(s); position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 24px; height: 24px; border-radius: 50%; background: #e6eaef; line-height: 24px; color: #fff; font-weight: 700; }
.od__track li.is-done { color: var(--color-text); }
.od__track li.is-done::before { background: var(--color-green, #009319); }
.od__items { width: 100%; border-collapse: collapse; font-size: 14px; }
.od__items th, .od__items td { padding: 10px; border-bottom: 1px solid #eef1f5; text-align: left; }
.od__items th { font-size: 12px; color: #5e6a75; }
.od__items a { color: var(--color-primary); }
.od__cols { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px; }
.od__cols section { padding: 16px; border-radius: 12px; background: #f9f9fa; font-size: 14px; }
.od__cols h2 { margin: 0 0 10px; font-size: 16px; }
.od__cols dl { margin: 0; display: grid; gap: 8px; }
.od__cols dl div { display: flex; justify-content: space-between; }
.od__cols dd { margin: 0; }
.od__total { padding-top: 8px; border-top: 1px solid #e6eaef; font-weight: 700; }
@media (max-width: 768px) { .od__cols { grid-template-columns: 1fr; } .od__items { font-size: 12px; } }
</style>
