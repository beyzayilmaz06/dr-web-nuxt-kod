// CART STORE (sepet): Her satır { product, qty, selected }.
//  - selected: sepette işaretli mi (gerçek sitedeki gibi sadece işaretli ürünler hesaplanır ve sipariş edilir)
//  - Sepet tarayıcının localStorage'ında saklanır, sayfa yenilense de kaybolmaz.
//    localStorage sadece tarayıcıda olduğu için restore() layout'un onMounted'ında çağrılır (SSR uyumu).
//  - Başka store kullanır: checkout() siparişi API'ye gönderir, sonra useUserStore().addOrder() ile
//    siparişi üyenin geçmişine ekler (store'lar birbirini import edebilir).
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'
import { SHIPPING_TIERS, shippingFor } from '#shared/shipping.js'

export { SHIPPING_TIERS, shippingFor }
const KEY = 'dr-cart'

export const useCartStore = defineStore('cart', () => {
  // --- state ---
  const items = ref([])
  const lastAdded = ref(null) // "Sepete eklendi" bildirimi için

  // --- getters ---
  const count = computed(() => items.value.reduce((n, i) => n + i.qty, 0)) // header'daki balon
  const selectedItems = computed(() => items.value.filter((i) => i.selected !== false))
  const selectedCount = computed(() => selectedItems.value.reduce((n, i) => n + i.qty, 0))
  const allSelected = computed(() => items.value.length > 0 && items.value.every((i) => i.selected !== false))
  const subtotal = computed(() => selectedItems.value.reduce((t, i) => t + i.product.price * i.qty, 0))
  const listTotal = computed(() => selectedItems.value.reduce((t, i) => t + (i.product.oldPrice || i.product.price) * i.qty, 0))
  const discount = computed(() => listTotal.value - subtotal.value)
  const shipping = computed(() => (selectedItems.value.length ? shippingFor(subtotal.value) : 0))
  const total = computed(() => subtotal.value + shipping.value)

  // --- actions ---
  function save () { localStorage.setItem(KEY, JSON.stringify(items.value)) }
  function restore () {
    try { items.value = JSON.parse(localStorage.getItem(KEY)) || [] } catch { items.value = [] }
  }
  const find = (id) => items.value.find((i) => i.product.id === id)

  function add (product, qty = 1) {
    const line = find(product.id)
    if (line) line.qty = Math.min(line.qty + qty, 10)
    else items.value.push({ product, qty, selected: true })
    lastAdded.value = { product, at: Date.now() }
    save()
  }
  function remove (id) { items.value = items.value.filter((i) => i.product.id !== id); save() }
  function setQty (id, qty) {
    const line = find(id)
    if (!line) return
    if (qty <= 0) return remove(id)
    line.qty = Math.min(qty, 10)
    save()
  }
  function toggleSelect (id) {
    const line = find(id)
    if (line) { line.selected = line.selected === false; save() }
  }
  function selectAll (on) { items.value.forEach((i) => { i.selected = on }); save() }
  // Sipariş verilen (işaretli) ürünler sepetten çıkar, işaretsizler kalır
  function removeSelected () { items.value = items.value.filter((i) => i.selected === false); save() }
  function clear () { items.value = []; save() }

  // Siparişi sunucuya gönder: POST /api/orders. Sunucu fiyatı kendi verisinden hesaplar.
  async function checkout () {
    const order = await $fetch('/api/orders', {
      method: 'POST',
      body: { items: selectedItems.value.map((i) => ({ id: i.product.id, qty: i.qty })) }
    })
    const user = useUserStore()
    if (user.isLoggedIn) user.addOrder(order) // üye ise Hesabım > Siparişlerim'de görünür
    removeSelected()
    return order
  }

  return {
    items, lastAdded,
    count, selectedItems, selectedCount, allSelected, subtotal, listTotal, discount, shipping, total,
    restore, add, remove, setQty, toggleSelect, selectAll, removeSelected, clear, checkout
  }
})
