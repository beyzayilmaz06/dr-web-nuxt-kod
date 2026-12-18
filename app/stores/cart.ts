// CART STORE (sepet): Her satır { product, qty, selected, variant }.
//  - Giriş yapılmamışsa sepet localStorage'da, giriş yapılmışsa Firestore "carts/{uid}" belgesinde saklanır.
//  - Giriş yapınca misafir sepeti üyenin sepetiyle birleştirilir.
//  - Başka store kullanır: auth (kim giriş yaptı?), ui (sepete eklendi bildirimi). Store'lar birbirini import edebilir.
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { CartItem, OrderQuote, Product } from '#types'
import { SHIPPING_TIERS, shippingFor } from '#shared/shipping'
import { useAuthStore } from './auth'
import { useUiStore } from './ui'

export { SHIPPING_TIERS, shippingFor }
const GUEST_KEY = 'dr-cart'
export const MAX_QTY = 10

export const useCartStore = defineStore('cart', () => {
  // API yardımcısı store oluşurken bir kez alınır: "await"ten sonra çağrılan useApi() Nuxt bağlamını kaybedebilir
  const api = useApi()
  const auth = useAuthStore()
  const ui = useUiStore()

  // --- state ---
  const items = ref<CartItem[]>([])
  const loaded = ref(false)

  // --- getters ---
  const count = computed(() => items.value.reduce((n, i) => n + i.qty, 0)) // header'daki balon
  const selectedItems = computed(() => items.value.filter((i) => i.selected))
  const selectedCount = computed(() => selectedItems.value.reduce((n, i) => n + i.qty, 0))
  const allSelected = computed(() => items.value.length > 0 && items.value.every((i) => i.selected))
  const subtotal = computed(() => selectedItems.value.reduce((t, i) => t + i.product.price * i.qty, 0))
  const listTotal = computed(() => selectedItems.value.reduce((t, i) => t + (i.product.oldPrice ?? i.product.price) * i.qty, 0))
  const discount = computed(() => listTotal.value - subtotal.value)
  const shipping = computed(() => (selectedItems.value.length ? shippingFor(subtotal.value) : 0))
  const total = computed(() => subtotal.value + shipping.value)
  const isEmpty = computed(() => selectedItems.value.length === 0)

  // --- kaydetme ---
  function readGuest (): CartItem[] {
    try { return JSON.parse(localStorage.getItem(GUEST_KEY) ?? '[]') as CartItem[] } catch { return [] }
  }
  async function persist (): Promise<void> {
    if (import.meta.server) return
    if (auth.uid) await auth.backend().saveCart(auth.uid, items.value)
    else localStorage.setItem(GUEST_KEY, JSON.stringify(items.value))
  }

  /** Oturum değişince sepeti yükle: misafir -> localStorage, üye -> Firestore (+ misafir sepetini birleştir) */
  async function load (): Promise<void> {
    if (!auth.uid) {
      items.value = readGuest()
    } else {
      const remote = await auth.backend().getCart(auth.uid)
      const guest = readGuest()
      guest.forEach((g) => {
        const line = remote.find((r) => r.product.id === g.product.id)
        if (line) line.qty = Math.min(line.qty + g.qty, MAX_QTY)
        else remote.push(g)
      })
      items.value = remote
      if (guest.length) { localStorage.removeItem(GUEST_KEY); await persist() }
    }
    loaded.value = true
  }

  let started = false
  function init (): void {
    if (started || import.meta.server) return
    started = true
    watch(() => auth.uid, () => { void load() }, { immediate: auth.ready })
    if (!auth.ready) watch(() => auth.ready, (r) => { if (r) void load() }, { once: true })
  }

  // --- actions ---
  const find = (id: number) => items.value.find((i) => i.product.id === id)

  function add (product: Product, qty = 1, variant?: string): void {
    const line = find(product.id)
    if (line) line.qty = Math.min(line.qty + qty, MAX_QTY)
    else items.value.push({ product, qty: Math.min(qty, MAX_QTY), selected: true, variant })
    ui.toast('Ürün sepetinize eklendi', 'success', product)
    void persist()
  }
  function remove (id: number): void { items.value = items.value.filter((i) => i.product.id !== id); void persist() }
  function setQty (id: number, qty: number): void {
    const line = find(id)
    if (!line) return
    if (qty <= 0) return remove(id)
    line.qty = Math.min(qty, MAX_QTY)
    void persist()
  }
  function toggleSelect (id: number): void {
    const line = find(id)
    if (line) { line.selected = !line.selected; void persist() }
  }
  function selectAll (on: boolean): void { items.value.forEach((i) => { i.selected = on }); void persist() }
  /** Sipariş verilen (işaretli) ürünler sepetten çıkar, işaretsizler kalır */
  function removeSelected (): void { items.value = items.value.filter((i) => !i.selected); void persist() }
  function clear (): void { items.value = []; void persist() }

  /** Seçili ürünlerin tutarını SUNUCUDA hesaplat (Express POST /api/orders/quote) */
  async function quote (shippingId: 'standard' | 'express' | 'store'): Promise<OrderQuote> {
    const body = { items: selectedItems.value.map((i) => ({ productId: i.product.id, qty: i.qty, variant: i.variant })), shipping: shippingId }
    return (await api.post<OrderQuote>('/orders/quote', body)).data
  }

  return {
    items, loaded,
    count, selectedItems, selectedCount, allSelected, subtotal, listTotal, discount, shipping, total, isEmpty,
    init, load, add, remove, setQty, toggleSelect, selectAll, removeSelected, clear, quote
  }
})
