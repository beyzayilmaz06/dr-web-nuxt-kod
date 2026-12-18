<script setup lang="ts">
// Organizma: Bildirimler (toast). Sağ üstte üst üste görünür, 3,5 sn sonra kaybolur.
// ui store'daki "toasts" listesini okur. Sepete ekleme bildiriminde ürün ve "Sepete Git" butonu çıkar.
import ProductImage from '~/components/atoms/ProductImage.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import { useUiStore } from '~/stores/ui'
import { formatPrice } from '~/utils/format'

const ui = useUiStore()
const icon = { success: 'check', error: 'alert', info: 'info' } as const
</script>

<template>
  <div class="toasts" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in ui.toasts" :key="t.id" class="toast" :class="`toast--${t.type}`" role="status">
        <p class="toast__head"><BaseIcon :name="icon[t.type]" :size="16" /> {{ t.message }}</p>
        <template v-if="t.product">
          <div class="toast__row">
            <ProductImage :product="t.product" :width="44" />
            <div class="toast__info">
              <strong>{{ t.product.title }}</strong>
              <span>{{ formatPrice(t.product.price) }}</span>
            </div>
          </div>
          <button type="button" class="toast__btn" @click="ui.dismiss(t.id); ui.openDrawer('miniCart')">Sepete Git</button>
        </template>
        <button type="button" class="toast__x" aria-label="Kapat" @click="ui.dismiss(t.id)">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts { position: fixed; top: 100px; right: max(16px, calc((100vw - 1216px) / 2)); z-index: 210; display: flex; flex-direction: column; gap: 10px; width: 320px; max-width: calc(100vw - 32px); }
.toast { position: relative; padding: 14px 16px; background: #fff; border: 1px solid #e9e9f4; border-left: 4px solid var(--color-success); border-radius: 8px; box-shadow: 0 8px 24px rgba(7, 21, 45, .15); }
.toast--error { border-left-color: var(--color-accent); }
.toast--info { border-left-color: var(--color-primary); }
.toast__head { display: flex; align-items: center; gap: 6px; margin: 0; padding-right: 16px; font-size: 14px; font-weight: 600; color: var(--color-success); }
.toast--error .toast__head { color: var(--color-accent); }
.toast--info .toast__head { color: var(--color-primary); }
.toast__row { display: flex; gap: 12px; align-items: center; margin-top: 12px; }
.toast__info { display: flex; flex-direction: column; font-size: 13px; color: var(--color-dark); }
.toast__info span { margin-top: 4px; font-weight: 700; color: var(--color-primary); }
.toast__btn { width: 100%; height: 40px; margin-top: 14px; border: none; border-radius: 5px; background: var(--color-primary); color: #fff; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.toast__x { position: absolute; top: 8px; right: 10px; padding: 0; border: none; background: none; font-size: 18px; color: #8a99a8; cursor: pointer; }
.toast-enter-active, .toast-leave-active { transition: opacity .2s, transform .2s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
