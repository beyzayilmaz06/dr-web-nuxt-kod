// FAVORITES STORE (favori listesi): Ürünlerin kendisini localStorage'da saklar.
// Başka store kullanır: moveToCart() ürünü sepet store'una (useCartStore) ekler.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useCartStore } from './cart'

const KEY = 'dr-favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref([])

  const count = computed(() => items.value.length)
  const has = (id) => items.value.some((p) => p.id === id)

  function save () { localStorage.setItem(KEY, JSON.stringify(items.value)) }
  function restore () {
    try { items.value = JSON.parse(localStorage.getItem(KEY)) || [] } catch { items.value = [] }
  }
  function toggle (product) {
    items.value = has(product.id) ? items.value.filter((p) => p.id !== product.id) : [product, ...items.value]
    save()
  }
  // Favoriden sepete taşı
  function moveToCart (product) {
    useCartStore().add(product)
  }

  return { items, count, has, restore, toggle, moveToCart }
})
