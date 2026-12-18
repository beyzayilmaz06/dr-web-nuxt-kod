<script setup lang="ts">
// SAYFA: Sipariş onayı (/siparis-onay/:id). Render: CSR. Middleware: auth.
// Ödeme sonrası buraya gelinir; sipariş Firestore "orders" koleksiyonundan okunur (sadece sahibi okuyabilir).
import { ref, onMounted } from 'vue'
import type { Order } from '#types'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseAlert from '~/components/atoms/BaseAlert.vue'
import { useAccountStore } from '~/stores/account'
import { formatPrice, formatDate } from '~/utils/format'

definePageMeta({ layout: 'checkout', middleware: 'auth' })
useSeoMeta({ title: 'Siparişiniz Alındı', robots: 'noindex' })

const route = useRoute()
const account = useAccountStore()
const order = ref<Order | null>(null)
const loading = ref(true)
onMounted(async () => {
  try { order.value = await account.getOrder(String(route.params.id)) } catch { order.value = null } finally { loading.value = false }
})
const methodLabel = { card: 'Kredi / Banka Kartı', transfer: 'Havale / EFT', door: 'Kapıda Ödeme' } as const
</script>

<template>
  <div class="container confirm">
    <div v-if="loading" class="confirm__loading"><BaseSpinner /> Sipariş bilgileri yükleniyor...</div>
    <BaseAlert v-else-if="!order" type="error">Sipariş bulunamadı. <NuxtLink to="/hesabim/siparislerim">Siparişlerim</NuxtLink> sayfasına bakabilirsiniz.</BaseAlert>
    <section v-else class="confirm__box">
      <span class="confirm__icon"><BaseIcon name="check" :size="40" /></span>
      <h1>Siparişiniz alındı!</h1>
      <p>Sipariş numaranız <b>{{ order.number }}</b>. {{ formatDate(order.createdAt) }} tarihinde oluşturuldu.</p>

      <dl class="confirm__info">
        <div><dt>Teslimat Adresi</dt><dd>{{ order.address.name }} {{ order.address.surname }}, {{ order.address.line }}, {{ order.address.district }} / {{ order.address.city }}</dd></div>
        <div><dt>Kargo</dt><dd>{{ order.shipping.title }}</dd></div>
        <div><dt>Ödeme</dt><dd>{{ methodLabel[order.payment.method] }}<template v-if="order.payment.cardLast4"> (**** {{ order.payment.cardLast4 }})</template></dd></div>
        <div><dt>Tutar</dt><dd><b>{{ formatPrice(order.total) }}</b></dd></div>
      </dl>

      <ul class="confirm__items">
        <li v-for="i in order.items" :key="i.productId + (i.variant ?? '')">
          <NuxtLink :to="`/urun/${i.productId}`">{{ i.title }}</NuxtLink>
          <span>{{ i.qty }} x {{ formatPrice(i.price) }}</span>
        </li>
      </ul>

      <div class="confirm__actions">
        <BaseButton @click="navigateTo(`/hesabim/siparislerim/${order.id}`)">Sipariş Detayı</BaseButton>
        <BaseButton variant="outline" @click="navigateTo('/')">Alışverişe Devam Et</BaseButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.confirm { padding: 40px 8px 60px; }
.confirm__loading { display: flex; justify-content: center; gap: 10px; padding: 80px 0; color: #5e6a75; }
.confirm__box { max-width: 680px; margin: 0 auto; padding: 32px; border: 1px solid #e6eaef; border-radius: 16px; text-align: center; }
.confirm__icon { display: inline-flex; align-items: center; justify-content: center; width: 72px; height: 72px; border-radius: 50%; background: #e7f6e7; color: var(--color-green, #009319); }
.confirm__box h1 { margin: 14px 0 6px; font-size: 26px; color: var(--color-text); }
.confirm__box > p { margin: 0 0 20px; color: #5e6a75; }
.confirm__info { display: grid; gap: 10px; margin: 0 0 20px; padding: 16px; border-radius: 10px; background: #f9f9fa; text-align: left; }
.confirm__info div { display: grid; grid-template-columns: 140px 1fr; gap: 10px; font-size: 14px; }
.confirm__info dt { color: #5e6a75; }
.confirm__info dd { margin: 0; }
.confirm__items { margin: 0 0 24px; padding: 0; list-style: none; text-align: left; font-size: 14px; }
.confirm__items li { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid #eef1f5; }
.confirm__items a { color: var(--color-primary); }
.confirm__actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; }
@media (max-width: 600px) { .confirm__box { padding: 20px; } .confirm__info div { grid-template-columns: 1fr; gap: 2px; } }
</style>
