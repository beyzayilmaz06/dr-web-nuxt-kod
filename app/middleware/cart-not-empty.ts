// Route middleware: Sepette seçili ürün yoksa ödeme sayfasına girilemez, sepete yönlendirilir.
// Kullanım: definePageMeta({ middleware: ['auth', 'cart-not-empty'] })
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'

export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  await useAuthStore().waitUntilReady()
  const cart = useCartStore()
  if (!cart.loaded) await cart.load()
  if (cart.isEmpty) {
    useUiStore().toast('Ödemeye geçmek için sepetinizde seçili ürün olmalı.', 'info')
    return navigateTo('/sepetim')
  }
})
