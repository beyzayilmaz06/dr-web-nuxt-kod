<script setup lang="ts">
// Organizma: Sipariş özeti kutusu (sepet ve ödeme sayfalarının sağ sütunu).
// Tutarlar prop olarak gelir (sepette store hesaplar, ödemede Express API /orders/quote hesaplar).
import { computed } from 'vue'
import type { CartItem } from '#types'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ProductImage from '~/components/atoms/ProductImage.vue'
import { formatPrice } from '~/utils/format'

const props = withDefaults(defineProps<{
  items: CartItem[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  buttonText?: string
  disabled?: boolean
  loading?: boolean
  /** Ödeme sayfasında ürünlerin küçük listesi de gösterilir */
  showItems?: boolean
}>(), { buttonText: 'Devam Et', disabled: false, loading: false, showItems: false })
defineEmits<{ submit: [] }>()

const count = computed(() => props.items.reduce((n, i) => n + i.qty, 0))
</script>

<template>
  <aside class="summary" aria-label="Sipariş özeti">
    <h2 class="summary__title">Sipariş Özeti <small>({{ count }} ürün)</small></h2>

    <ul v-if="showItems" class="summary__items">
      <li v-for="i in items" :key="i.product.id + (i.variant ?? '')">
        <ProductImage :product="i.product" :width="40" />
        <span class="summary__name">{{ i.product.title }} <small v-if="i.variant">({{ i.variant }})</small></span>
        <span class="summary__qty">x{{ i.qty }}</span>
      </li>
    </ul>

    <dl class="summary__rows">
      <div><dt>Ürünler Toplamı</dt><dd>{{ formatPrice(subtotal + discount) }}</dd></div>
      <div v-if="discount > 0" class="is-discount"><dt>Toplam İndirim</dt><dd>-{{ formatPrice(discount) }}</dd></div>
      <div><dt>Kargo</dt><dd>{{ shipping === 0 ? 'Bedava' : formatPrice(shipping) }}</dd></div>
      <div class="summary__total"><dt>Ödenecek Tutar</dt><dd>{{ formatPrice(total) }}</dd></div>
    </dl>

    <BaseButton block size="lg" :disabled="disabled" :loading="loading" @click="$emit('submit')">{{ buttonText }}</BaseButton>
    <p class="summary__secure"><BaseIcon name="lock" :size="14" /> Güvenli alışveriş (demo: gerçek ödeme alınmaz)</p>
    <slot />
  </aside>
</template>

<style scoped>
.summary { position: sticky; top: 100px; padding: 20px; border: 1px solid #e6eaef; border-radius: 12px; background: #fff; }
.summary__title { margin: 0 0 16px; font-size: 18px; font-weight: 700; color: var(--color-text); }
.summary__title small { font-size: 13px; font-weight: 400; color: #5e6a75; }
.summary__items { margin: 0 0 14px; padding: 0 0 14px; list-style: none; border-bottom: 1px solid #eef1f5; display: grid; gap: 10px; }
.summary__items li { display: flex; align-items: center; gap: 10px; font-size: 13px; }
.summary__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.summary__qty { color: #5e6a75; }
.summary__rows { margin: 0 0 16px; display: grid; gap: 10px; }
.summary__rows div { display: flex; justify-content: space-between; font-size: 14px; }
.summary__rows dt { color: #5e6a75; }
.summary__rows dd { margin: 0; font-weight: 600; }
.summary__rows .is-discount dd { color: var(--color-green, #009319); }
.summary__total { padding-top: 12px; border-top: 1px solid #eef1f5; }
.summary__total dt, .summary__total dd { font-size: 16px; font-weight: 700; color: var(--color-text); }
.summary__secure { display: flex; align-items: center; gap: 6px; margin: 12px 0 0; font-size: 12px; color: #5e6a75; }
@media (max-width: 900px) { .summary { position: static; } }
</style>
