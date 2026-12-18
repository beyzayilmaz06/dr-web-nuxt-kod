// SUNUCU testleri: firewall kuralları ve API'nin kullandığı iş mantığı (server/utils)
import { describe, it, expect } from 'vitest'
import { isAllowedIp, isSuspiciousUrl, createRateLimiter, ALLOWED_METHODS } from '../server/utils/firewall.js'
import { shippingFor } from '#shared/shipping.js'
import { getListing, suggest, getProduct, getInfoPage } from '../server/utils/shop.js'

describe('firewall', () => {
  it('sadece localhost IP\'lerine izin verir', () => {
    expect(isAllowedIp('127.0.0.1')).toBe(true)
    expect(isAllowedIp('::1')).toBe(true)
    expect(isAllowedIp('85.105.10.20')).toBe(false)
  })

  it('şüpheli adresleri yakalar, normal adresleri geçirir', () => {
    expect(isSuspiciousUrl('/../../etc/passwd')).toBe(true)
    expect(isSuspiciousUrl('/..%2f..%2fetc/passwd')).toBe(true)
    expect(isSuspiciousUrl('/.env')).toBe(true)
    expect(isSuspiciousUrl('/wp-admin/')).toBe(true)
    expect(isSuspiciousUrl('/arama?q=<script>alert(1)</script>')).toBe(true)
    expect(isSuspiciousUrl('/kategori/kitap/roman')).toBe(false)
    expect(isSuspiciousUrl('/arama?q=sabahattin%20ali')).toBe(false)
  })

  it('DELETE/PUT gibi metotlara izin vermez', () => {
    expect(ALLOWED_METHODS).toContain('GET')
    expect(ALLOWED_METHODS).not.toContain('DELETE')
  })

  it('rate limit: sınır aşılınca reddeder, süre dolunca sıfırlanır', () => {
    const check = createRateLimiter({ limit: 3, windowMs: 1000 })
    expect(check('1.1.1.1', 0).allowed).toBe(true)
    expect(check('1.1.1.1', 10).allowed).toBe(true)
    expect(check('1.1.1.1', 20).allowed).toBe(true)
    expect(check('1.1.1.1', 30).allowed).toBe(false) // 4. istek
    expect(check('2.2.2.2', 30).allowed).toBe(true) // başka IP etkilenmez
    expect(check('1.1.1.1', 1500).allowed).toBe(true) // yeni pencere
  })
})

describe('kargo kuralı (ortak kod: shared/shipping.js)', () => {
  it('tutara göre kargo ücreti', () => {
    expect(shippingFor(0)).toBe(89.9)
    expect(shippingFor(999.99)).toBe(89.9)
    expect(shippingFor(1000)).toBe(29.9)
    expect(shippingFor(1500)).toBe(0)
  })
})

describe('API iş mantığı (server/utils/shop.js)', () => {
  it('alt kategori listesi ürün döndürür', () => {
    const r = getListing({ category: 'kitap', sub: 'roman' })
    expect(r.mode).toBe('list')
    expect(r.items.length).toBeGreaterThan(0)
    expect(r.subLabel).toBe('Roman')
  })

  it('ana kategori vitrin sayfası döndürür', () => {
    expect(getListing({ category: 'kitap' }).mode).toBe('landing')
  })

  it('olmayan kategori notFound döner', () => {
    expect(getListing({ category: 'yok-boyle-bir-sey' }).mode).toBe('notFound')
  })

  it('arama tüm kelimeleri içeren ürünleri bulur', () => {
    const r = getListing({ q: 'sabahattin ali' })
    expect(r.mode).toBe('search')
    expect(r.items.every((p) => `${p.title} ${p.author} ${p.publisher}`.toLocaleLowerCase('tr').includes('sabahattin'))).toBe(true)
  })

  it('arama önerisi en fazla 6 sonuç, 2 harften kısa yazıda boş', () => {
    expect(suggest('a')).toEqual([])
    expect(suggest('ro').length).toBeLessThanOrEqual(6)
  })

  it('ürün detayı ve benzer ürünler', () => {
    const r = getProduct('20001')
    expect(r.product.title).toBe('Portakal ve Ekmek Bıçağı')
    expect(r.similar.length).toBeGreaterThan(0)
    expect(getProduct('999999999')).toBeNull()
  })

  it('A-Z bilgi sayfası isim listesi üretir', () => {
    const r = getInfoPage('yazarlar')
    expect(r.names.length).toBeGreaterThan(10)
    expect(r.featured.length).toBeLessThanOrEqual(14)
  })
})
