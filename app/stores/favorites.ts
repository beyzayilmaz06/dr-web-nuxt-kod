// FAVORITES STORE (favori listesi): Ürünleri saklar. Misafirde localStorage, üyede Firestore "favorites/{uid}".
// Başka store kullanır: moveToCart() ürünü sepet store'una ekler, ui store bildirim gösterir.
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Product } from '#types'
import { useAuthStore } from './auth'
import { useCartStore } from './cart'
import { useUiStore } from './ui'

const GUEST_KEY = 'dr-favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  const auth = useAuthStore()
  const ui = useUiStore()
  const items = ref<Product[]>([])

  const count = computed(() => items.value.length)
  const has = (id: number): boolean => items.value.some((p) => p.id === id)

  function readGuest (): Product[] {
    try { return JSON.parse(localStorage.getItem(GUEST_KEY) ?? '[]') as Product[] } catch { return [] }
  }
  async function persist (): Promise<void> {
    if (import.meta.server) return
    if (auth.uid) await auth.backend().saveFavorites(auth.uid, items.value)
    else localStorage.setItem(GUEST_KEY, JSON.stringify(items.value))
  }
  async function load (): Promise<void> {
    if (!auth.uid) { items.value = readGuest(); return }
    const remote = await auth.backend().getFavorites(auth.uid)
    const guest = readGuest().filter((g) => !remote.some((r) => r.id === g.id))
    items.value = [...guest, ...remote]
    if (guest.length) { localStorage.removeItem(GUEST_KEY); await persist() }
  }

  let started = false
  function init (): void {
    if (started || import.meta.server) return
    started = true
    watch(() => auth.uid, () => { void load() }, { immediate: auth.ready })
    if (!auth.ready) watch(() => auth.ready, (r) => { if (r) void load() }, { once: true })
  }

  function toggle (product: Product): void {
    const adding = !has(product.id)
    items.value = adding ? [product, ...items.value] : items.value.filter((p) => p.id !== product.id)
    ui.toast(adding ? 'Ürün favorilerinize eklendi' : 'Ürün favorilerinizden çıkarıldı', adding ? 'success' : 'info')
    void persist()
  }

  /** Favoriden sepete taşı (store'lar birbirini kullanır) */
  function moveToCart (product: Product): void { useCartStore().add(product) }

  return { items, count, has, init, load, toggle, moveToCart }
})
