<script setup>
// Organizma: Sepete ürün eklenince sağ üstte görünen bildirim.
// Hangi ürünün gösterileceğini üst bileşen (layout) "product" prop'u ile verir;
// kapatılınca "close" olayı yukarı gönderilir. Bileşen store'a dokunmaz.
import ProductImage from '@/components/atoms/ProductImage.vue'
import { formatPrice } from '@/utils/format'

defineProps({ product: { type: Object, default: null } })
defineEmits(['close'])
</script>

<template>
  <Transition name="toast">
    <div v-if="product" class="toast" role="status">
      <p class="toast__head">✓ Ürün sepetinize eklendi</p>
      <div class="toast__row">
        <ProductImage :product="product" :width="44" />
        <div class="toast__info">
          <strong>{{ product.title }}</strong>
          <span>{{ formatPrice(product.price) }}</span>
        </div>
      </div>
      <RouterLink to="/sepetim" class="toast__btn" @click="$emit('close')">Sepete Git</RouterLink>
    </div>
  </Transition>
</template>

<style scoped>
.toast {
  position: fixed; top: 100px; right: max(16px, calc((100vw - 1216px) / 2)); z-index: 80;
  width: 320px; padding: 16px; background: #fff; border: 1px solid #e9e9f4; border-radius: 8px;
  box-shadow: 0 8px 24px rgba(7, 21, 45, .15);
}
.toast__head { margin: 0 0 12px; font-size: 14px; font-weight: 600; color: var(--color-success); }
.toast__row { display: flex; gap: 12px; align-items: center; }
.toast__info { display: flex; flex-direction: column; font-size: 13px; color: var(--color-dark); }
.toast__info span { margin-top: 4px; font-weight: 700; color: var(--color-primary); }
.toast__btn {
  display: block; margin-top: 14px; height: 40px; line-height: 40px; text-align: center;
  border-radius: 5px; background: var(--color-primary); color: #fff; font-size: 14px; font-weight: 600;
}
.toast-enter-active, .toast-leave-active { transition: opacity .2s, transform .2s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
