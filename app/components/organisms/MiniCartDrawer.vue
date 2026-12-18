<script setup lang="ts">
// Organizma: Mini sepet çekmecesi. Header'daki "Sepetim"e basınca sağdan açılır.
// Sepet satırları (CartItem molekülü), toplam ve "Sepete Git" / "Alışverişi Tamamla" butonları.
import { computed } from 'vue'
import DrawerShell from '~/components/molecules/DrawerShell.vue'
import CartItem from '~/components/molecules/CartItem.vue'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { formatPrice } from '~/utils/format'

const cart = useCartStore()
const ui = useUiStore()
const open = computed(() => ui.drawer === 'miniCart')
const go = (path: string) => { ui.closeDrawer(); void navigateTo(path) }
</script>

<template>
  <DrawerShell :open="open" :title="`Sepetim (${cart.count} Ürün)`" side="right" :width="420" @close="ui.closeDrawer()">
    <div v-if="!cart.items.length" class="mini__empty">
      <p><strong>Sepetiniz boş.</strong></p>
      <p>Biraz gezinmeye ne dersiniz?</p>
      <button type="button" class="mini__btn" @click="go('/')">Alışverişe Başla</button>
    </div>
    <CartItem
      v-for="line in cart.items" v-else :key="line.product.id" :line="line" compact
      @change-qty="(id, qty) => cart.setQty(id, qty)" @remove="(l) => cart.remove(l.product.id)"
    />
    <template v-if="cart.items.length" #footer>
      <div class="mini__row"><span>Ara Toplam</span><b>{{ formatPrice(cart.subtotal) }}</b></div>
      <div class="mini__row"><span>Kargo</span><span>{{ cart.shipping ? formatPrice(cart.shipping) : 'Ücretsiz' }}</span></div>
      <div class="mini__row mini__row--total"><span>Toplam</span><b>{{ formatPrice(cart.total) }}</b></div>
      <div class="mini__btns">
        <button type="button" class="mini__btn mini__btn--light" @click="go('/sepetim')">Sepete Git</button>
        <button type="button" class="mini__btn" :disabled="cart.isEmpty" @click="go('/odeme')">Alışverişi Tamamla</button>
      </div>
    </template>
  </DrawerShell>
</template>

<style scoped>
.mini__empty { padding: 40px 0; text-align: center; font-size: 14px; color: #5e6a75; }
.mini__row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 14px; }
.mini__row--total { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--color-border); font-size: 16px; }
.mini__row--total b { color: var(--color-primary); }
.mini__btns { display: flex; gap: 10px; margin-top: 14px; }
.mini__btn { flex: 1; height: 44px; padding: 0 16px; border: none; border-radius: 6px; background: var(--color-primary); color: #fff; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.mini__btn--light { background: #e6edf4; color: var(--color-primary); }
.mini__btn:disabled { opacity: .5; cursor: not-allowed; }
</style>
