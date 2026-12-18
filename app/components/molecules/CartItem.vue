<script setup lang="ts">
// Molekül: Sepetteki ürün satırı (seçim kutusu, favori kalbi, görsel, adet seçici, bilgiler, fiyat).
// compact: mini sepet çekmecesindeki küçük hali (seçim kutusu ve favori yok).
// Store'a dokunmaz; bütün işlemler emit ile sayfaya/organizmaya gider.
import { computed } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ProductImage from '~/components/atoms/ProductImage.vue'
import QuantitySelector from './QuantitySelector.vue'
import { formatPrice } from '~/utils/format'
import type { CartItem } from '#types'

const props = withDefaults(defineProps<{ line: CartItem; favorite?: boolean; shipDate?: string; compact?: boolean }>(), {
  favorite: false, shipDate: '', compact: false
})
defineEmits<{ 'toggle-select': [id: number]; 'toggle-favorite': [line: CartItem]; 'change-qty': [id: number, qty: number]; remove: [line: CartItem] }>()

const p = computed(() => props.line.product)
const discounted = computed(() => !!p.value.oldPrice && p.value.oldPrice > p.value.price)
</script>

<template>
  <article class="prd" :class="{ 'is-off': !line.selected, 'prd--compact': compact }">
    <label v-if="!compact" class="chk prd__check">
      <input type="checkbox" :checked="line.selected" :aria-label="`${p.title} seç`" @change="$emit('toggle-select', p.id)" />
      <span class="chk__box" />
    </label>
    <button v-if="!compact" type="button" class="prd__fav" :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="$emit('toggle-favorite', line)">
      <BaseIcon :name="favorite ? 'heart' : 'heart-o'" :size="18" />
    </button>

    <div class="prd__left">
      <RouterLink :to="`/urun/${p.id}`" class="prd__img"><ProductImage :product="p" :width="compact ? 44 : 52" /></RouterLink>
      <QuantitySelector :qty="line.qty" @change="$emit('change-qty', p.id, $event)" @remove="$emit('remove', line)" />
    </div>

    <div class="prd__right">
      <div class="prd__info">
        <RouterLink :to="`/urun/${p.id}`" class="prd__name">{{ p.title }}</RouterLink>
        <span v-if="p.author" class="prd__author">{{ p.author }}</span>
        <span class="prd__media">{{ line.variant || p.format || p.publisher || '-' }}</span>
        <span v-if="shipDate && !compact" class="prd__cargo">Tahmini <b>{{ shipDate }}</b> kargoda</span>
      </div>
      <div class="prd__price">
        <template v-if="discounted">
          <s>{{ formatPrice((p.oldPrice ?? 0) * line.qty) }}</s>
          <span v-if="!compact" class="prd__disc-label">İndirimli Fiyat :</span>
          <b class="prd__disc">{{ formatPrice(p.price * line.qty) }}</b>
        </template>
        <b v-else>{{ formatPrice(p.price * line.qty) }}</b>
      </div>
    </div>
  </article>
</template>

<style scoped>
.chk { position: relative; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; }
.chk input { position: absolute; opacity: 0; width: 20px; height: 20px; margin: 0; cursor: pointer; }
.chk__box { flex: 0 0 20px; height: 20px; border-radius: 3px; background: rgba(8, 71, 147, .1); }
.chk input:checked + .chk__box { background: #084793 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3.2 3L15 6.5' fill='none' stroke='%23fff' stroke-width='2.2'/%3E%3C/svg%3E") center/16px no-repeat; }
.chk input:focus-visible + .chk__box { outline: 2px solid #084793; outline-offset: 2px; }
.prd { position: relative; display: flex; min-height: 170px; padding: 16px 40px; margin: 15px 0; background: rgba(94, 106, 117, .04); }
.prd.is-off .prd__left, .prd.is-off .prd__right { opacity: .55; }
.prd__check { position: absolute; top: 16px; left: 12px; }
.prd__fav { position: absolute; top: 14px; right: 12px; padding: 0; border: none; background: none; color: #084793; cursor: pointer; }
.prd__left { flex: 0 0 88px; display: flex; flex-direction: column; align-items: center; }
.prd__img { width: 84px; height: 84px; display: flex; align-items: center; justify-content: center; background: #fff; }
.prd__img :deep(.pimg) { max-height: 80px; }
.prd__right { width: calc(100% - 115px); margin-left: 30px; display: flex; justify-content: space-between; gap: 20px; }
.prd__info { display: flex; flex-direction: column; gap: 6px; padding-right: 24px; }
.prd__name { font-size: 16px; font-weight: 500; line-height: 19.09px; color: #000; }
.prd__name:hover { text-decoration: underline; }
.prd__author { font-size: 14px; font-weight: 500; color: #5e6a75; }
.prd__media { font-size: 14px; font-weight: 500; color: #535353; }
.prd__cargo { font-size: 14px; font-weight: 500; color: #084793; }
.prd__cargo b { font-weight: 500; }
.prd__price { align-self: flex-end; display: flex; flex-direction: column; align-items: flex-end; text-align: right; white-space: nowrap; }
.prd__price b { font-size: 16px; font-weight: 700; color: #000; }
.prd__price s { font-size: 13px; color: #5e6a75; }
.prd__disc-label { margin-top: 2px; font-size: 12px; color: #139400; }
.prd__price b.prd__disc { color: #139400; }
/* Mini sepet çekmecesi */
.prd--compact { min-height: 0; padding: 12px; margin: 0 0 10px; }
.prd--compact .prd__left { flex-basis: 88px; }
.prd--compact .prd__img { width: 64px; height: 64px; }
.prd--compact .prd__right { margin-left: 12px; flex-direction: column; gap: 6px; }
.prd--compact .prd__info { padding: 0; gap: 2px; }
.prd--compact .prd__name { font-size: 13px; }
.prd--compact .prd__author, .prd--compact .prd__media { font-size: 12px; }
.prd--compact .prd__price { align-self: flex-start; align-items: flex-start; }
.prd--compact .prd__price b { font-size: 14px; }
@media (max-width: 600px) {
  .prd { padding: 40px 12px 12px; }
  .prd__right { flex-direction: column; margin-left: 14px; gap: 8px; }
  .prd__price { align-self: flex-start; align-items: flex-start; }
}
</style>
