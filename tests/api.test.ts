// EXPRESS API testleri: uç noktalar gerçek HTTP isteğiyle (supertest) denenir; sunucuyu port açmadan çalıştırır.
import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { createApp } from '../server-api/src/app'
import type { Product } from '../types'

const app = createApp({ rateLimit: 10_000 })

describe('Express API', () => {
  it('GET /api/health çalışıyor', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.data.ok).toBe(true)
  })

  it('GET /api/products: kategori filtresi, sayfalama ve meta bilgisi', async () => {
    const res = await request(app).get('/api/products').query({ category: 'kitap', limit: 5, page: 2 })
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(5)
    expect(res.body.meta.page).toBe(2)
    expect(res.body.meta.total).toBeGreaterThan(5)
    expect(res.body.meta.facets).toBeDefined()
  })

  it('GET /api/products: fiyata göre artan sıralama', async () => {
    const res = await request(app).get('/api/products').query({ category: 'kitap', sort: 'price-asc', limit: 20 })
    const prices = (res.body.data as Product[]).map((p) => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('GET /api/products: fiyat aralığı filtresi', async () => {
    const res = await request(app).get('/api/products').query({ category: 'kitap', minPrice: 100, maxPrice: 200, limit: 50 })
    expect((res.body.data as Product[]).every((p) => p.price >= 100 && p.price <= 200)).toBe(true)
  })

  it('GET /api/search: aranan kelimeyi içeren ürünler', async () => {
    const res = await request(app).get('/api/search').query({ q: 'sabahattin ali' })
    expect(res.status).toBe(200)
    expect(res.body.data.length).toBeGreaterThan(0)
    expect((res.body.data as Product[]).every((p) => `${p.title} ${p.author}`.toLocaleLowerCase('tr').includes('sabahattin'))).toBe(true)
  })

  it('GET /api/products/:id ürün detayı, olmayan ürün 404, geçersiz id 400', async () => {
    const ok = await request(app).get('/api/products/20001')
    expect(ok.body.data.product.title).toBe('Portakal ve Ekmek Bıçağı')
    expect(ok.body.data.variants.length).toBeGreaterThan(0)
    const missing = await request(app).get('/api/products/999999')
    expect(missing.status).toBe(404)
    expect(missing.body.error.code).toBe('NOT_FOUND')
    const bad = await request(app).get('/api/products/abc')
    expect(bad.status).toBe(400)
  })

  it('GET /api/brands ve /api/campaigns listeleri', async () => {
    const brands = await request(app).get('/api/brands')
    expect(brands.body.data.length).toBeGreaterThanOrEqual(8)
    const campaigns = await request(app).get('/api/campaigns')
    expect(campaigns.body.data.length).toBeGreaterThan(0)
  })

  it('bilinmeyen adres JSON 404, izin verilmeyen metot 405 döner', async () => {
    const notFound = await request(app).get('/api/yok-boyle')
    expect(notFound.status).toBe(404)
    expect(notFound.body.error).toBeDefined()
    const del = await request(app).delete('/api/products/20001')
    expect(del.status).toBe(405)
  })

  it('CORS: Nuxt adresine izin verir', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://127.0.0.1:3000')
    expect(res.headers['access-control-allow-origin']).toBe('http://127.0.0.1:3000')
  })

  it('POST /api/orders/quote: tutarı sunucu fiyatlarıyla hesaplar', async () => {
    const res = await request(app).post('/api/orders/quote').send({ items: [{ productId: 20001, qty: 2 }], shipping: 'standard' })
    expect(res.status).toBe(200)
    expect(res.body.data.subtotal).toBe(500)
    expect(res.body.data.total).toBe(res.body.data.subtotal + res.body.data.shippingPrice)
  })
})
