// PINIA STORE testleri: counter ve ui store'ları; adres sorgusu <-> filtre dönüşümü (useProducts)
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCounterStore } from '~/stores/counter'
import { useUiStore } from '~/stores/ui'
import { emptyFilters, filtersFromQuery, filtersToQuery } from '~/composables/useProducts'

beforeEach(() => setActivePinia(createPinia()))

describe('counter store', () => {
  it('increment / decrement / reset ve getter', () => {
    const c = useCounterStore()
    c.increment()
    c.increment(2)
    expect(c.count).toBe(3)
    expect(c.double).toBe(6)
    c.decrement(5)
    expect(c.count).toBe(0) // eksiye düşmez
    expect(c.isEmpty).toBe(true)
  })
})

describe('ui store', () => {
  it('aynı anda tek pencere veya çekmece açık olur', () => {
    const ui = useUiStore()
    ui.openDrawer('miniCart')
    ui.openModal('login')
    expect(ui.modal).toBe('login')
    expect(ui.drawer).toBeNull()
  })

  it('giriş başarılı olunca bekleyen işi çalıştırır', () => {
    const ui = useUiStore()
    let done = false
    ui.openLogin(() => { done = true })
    ui.loginSucceeded()
    expect(done).toBe(true)
    expect(ui.modal).toBeNull()
  })

  it('toast ekler ve kapatır', () => {
    const ui = useUiStore()
    ui.toast('Sepete eklendi')
    expect(ui.toasts).toHaveLength(1)
    ui.dismiss(ui.toasts[0]!.id)
    expect(ui.toasts).toHaveLength(0)
  })
})

describe('filtre <-> adres sorgusu (useProducts)', () => {
  it('filtreler adrese yazılıp geri okunabilir', () => {
    const f = { ...emptyFilters(), publishers: ['Can Yayınları'], ratings: [5, 4], minPrice: 100, freeShipping: true }
    const q = filtersToQuery(f)
    expect(q).toEqual({ publishers: ['Can Yayınları'], ratings: ['5', '4'], freeShipping: '1', minPrice: '100' })
    expect(filtersFromQuery(q)).toEqual(f)
  })

  it('boş filtre boş sorgu üretir', () => {
    expect(filtersToQuery(emptyFilters())).toEqual({})
  })
})
