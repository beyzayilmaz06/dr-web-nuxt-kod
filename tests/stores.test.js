// STORE testleri (Pinia): state, getter, action ve store'ların birbirini kullanması
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCounterStore } from '@/stores/counter'
import { useCartStore } from '@/stores/cart'
import { useFavoritesStore } from '@/stores/favorites'
import { useUserStore } from '@/stores/user'
import { useCatalogStore } from '@/stores/catalog'

const book = (id, price, oldPrice) => ({ id, title: 'Kitap ' + id, price, oldPrice })

beforeEach(() => {
  setActivePinia(createPinia()) // her test temiz bir Pinia ile başlar
  localStorage.clear()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

describe('counter store', () => {
  it('artırır, azaltır, sıfırlar ve getter hesaplar', () => {
    const c = useCounterStore()
    expect(c.isEmpty).toBe(true)
    c.increment(); c.increment(); c.increment()
    expect(c.count).toBe(3)
    expect(c.double).toBe(6)
    c.decrement()
    expect(c.count).toBe(2)
    c.decrement(10)
    expect(c.count).toBe(0) // eksiye düşmez
    c.increment(5); c.reset()
    expect(c.count).toBe(0)
  })
})

describe('cart store (sepet)', () => {
  it('ürün ekler, aynı ürünü tekrar ekleyince adedi artırır', () => {
    const cart = useCartStore()
    cart.add(book(1, 100))
    cart.add(book(1, 100))
    expect(cart.items).toHaveLength(1)
    expect(cart.count).toBe(2)
    expect(cart.subtotal).toBe(200)
  })

  it('adet en fazla 10 olur, 0 olunca ürün silinir', () => {
    const cart = useCartStore()
    cart.add(book(1, 10))
    cart.setQty(1, 50)
    expect(cart.count).toBe(10)
    cart.setQty(1, 0)
    expect(cart.items).toHaveLength(0)
  })

  it('kademeli kargo: 1.000 TL altı 89,90, 1.000-1.500 arası 29,90, 1.500 üstü bedava', () => {
    const cart = useCartStore()
    cart.add(book(1, 500))
    expect(cart.shipping).toBe(89.9)
    cart.add(book(2, 600))
    expect(cart.shipping).toBe(29.9)
    cart.add(book(3, 400))
    expect(cart.shipping).toBe(0)
  })

  it('sadece işaretli ürünler hesaba katılır', () => {
    const cart = useCartStore()
    cart.add(book(1, 100, 150))
    cart.add(book(2, 50))
    cart.toggleSelect(2)
    expect(cart.subtotal).toBe(100)
    expect(cart.discount).toBe(50)
    expect(cart.allSelected).toBe(false)
    cart.removeSelected()
    expect(cart.items.map((i) => i.product.id)).toEqual([2])
  })

  it('sepeti localStorage\'a kaydeder ve geri yükler', () => {
    useCartStore().add(book(7, 70))
    setActivePinia(createPinia())
    const fresh = useCartStore()
    expect(fresh.items).toHaveLength(0)
    fresh.restore()
    expect(fresh.items[0].product.id).toBe(7)
  })

  it('checkout: siparişi API\'ye gönderir, üye ise geçmişe ekler (cart -> user store)', async () => {
    const order = { no: 'DR1', total: 189.9, count: 1, date: '2026-12-09' }
    const fetchMock = vi.fn().mockResolvedValue(order)
    vi.stubGlobal('$fetch', fetchMock)
    const user = useUserStore()
    await user.register({ name: 'Ali', surname: 'Veli', email: 'ali@x.com', password: 'abc123', marketing: false })
    const cart = useCartStore()
    cart.add(book(1, 100))
    const result = await cart.checkout()
    expect(fetchMock).toHaveBeenCalledWith('/api/orders', expect.objectContaining({ method: 'POST', body: { items: [{ id: 1, qty: 1 }] } }))
    expect(result.no).toBe('DR1')
    expect(cart.items).toHaveLength(0)
    expect(user.user.orders[0].no).toBe('DR1')
  })
})

describe('favorites store', () => {
  it('ekler/çıkarır ve moveToCart ile sepet store\'una aktarır (favorites -> cart)', () => {
    const fav = useFavoritesStore()
    const cart = useCartStore()
    fav.toggle(book(3, 30))
    expect(fav.has(3)).toBe(true)
    fav.moveToCart(book(3, 30))
    expect(cart.count).toBe(1)
    fav.toggle(book(3, 30))
    expect(fav.count).toBe(0)
  })
})

describe('user store (yerel sahte üyelik)', () => {
  it('kayıt olur, aynı e-postayla ikinci kayıt reddedilir, giriş/çıkış yapar', async () => {
    const user = useUserStore()
    await user.register({ name: 'Ayşe', surname: 'Y', email: 'Ayse@X.com', password: 'abc123', marketing: true })
    expect(user.firstName).toBe('Ayşe')
    await expect(user.register({ name: 'A', surname: 'B', email: 'ayse@x.com', password: 'abc123' })).rejects.toThrow('zaten kullanılıyor')
    user.logout()
    expect(user.isLoggedIn).toBe(false)
    await expect(user.login('ayse@x.com', 'yanlis1')).rejects.toThrow()
    await user.login('ayse@x.com', 'abc123', true)
    expect(user.isLoggedIn).toBe(true)
    // şifre düz metin saklanmaz
    expect(JSON.stringify(user.users)).not.toContain('abc123')
  })
})

describe('catalog store (data fetching)', () => {
  it('veriyi API\'den çeker ve önbellekte tutar (ikinci istekte tekrar fetch etmez)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ product: { id: 5 }, similar: [] })
    vi.stubGlobal('$fetch', fetchMock)
    const catalog = useCatalogStore()
    await catalog.fetchProduct('5')
    await catalog.fetchProduct('5')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith('/api/products/5')
    expect(catalog.products['5'].product.id).toBe(5)
  })
})
