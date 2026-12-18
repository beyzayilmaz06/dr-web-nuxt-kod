// UI STORE: Arayüz durumu. Hangi pencere (modal) ve çekmece (drawer) açık, bildirimler (toast).
// Modal/çekmece bileşenleri bu store'u okur; ürün kartından "Hızlı Bakış"a basınca sayfa openQuickView() çağırır.
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Address, DrawerName, ModalName, Product, Toast, ToastType } from '#types'

export const useUiStore = defineStore('ui', () => {
  const modal = ref<ModalName>(null)
  const drawer = ref<DrawerName>(null)
  /** Hızlı bakış penceresindeki ürün */
  const quickViewProduct = ref<Product | null>(null)
  /** Adres penceresi düzenleme modundaysa düzenlenen adres */
  const editingAddress = ref<Address | null>(null)
  /** Giriş penceresi başarılı olunca yapılacak iş (ör. favoriye ekle) */
  let afterLogin: (() => void) | null = null
  const toasts = ref<Toast[]>([])
  let nextId = 1

  function openModal (name: Exclude<ModalName, null>) { drawer.value = null; modal.value = name }
  function closeModal () { modal.value = null; quickViewProduct.value = null; editingAddress.value = null }
  function openDrawer (name: Exclude<DrawerName, null>) { modal.value = null; drawer.value = name }
  function closeDrawer () { drawer.value = null }

  function openQuickView (product: Product) { quickViewProduct.value = product; openModal('quickView') }
  function openAddress (address: Address | null = null) { editingAddress.value = address; openModal('address') }
  function openLogin (then?: () => void) { afterLogin = then ?? null; openModal('login') }
  function loginSucceeded () {
    closeModal()
    const fn = afterLogin
    afterLogin = null
    fn?.()
  }

  /** Bildirim göster; 3,5 saniye sonra kendiliğinden kapanır */
  function toast (message: string, type: ToastType = 'success', product?: Product) {
    const id = nextId++
    toasts.value = [...toasts.value.slice(-2), { id, type, message, product }]
    if (import.meta.client) setTimeout(() => dismiss(id), 3500)
  }
  function dismiss (id: number) { toasts.value = toasts.value.filter((t) => t.id !== id) }

  return {
    modal, drawer, quickViewProduct, editingAddress, toasts,
    openModal, closeModal, openDrawer, closeDrawer, openQuickView, openAddress, openLogin, loginSucceeded, toast, dismiss
  }
})
