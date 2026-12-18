// POST /api/orders  ->  demo sipariş oluşturur. Gövde: { items: [{ id, qty }] }
// Fiyatlar tarayıcıdan gelen değere değil, SUNUCUDAKİ ürün verisine göre hesaplanır (güvenlik kuralı:
// istemciye güvenme). Sipariş RAM'de tutulur, ödeme alınmaz.
import { db } from '../utils/db.js'
import { shippingFor } from '#shared/shipping.js'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const items = Array.isArray(body?.items) ? body.items.slice(0, 50) : []
  const lines = items
    .map(({ id, qty }) => ({ product: db.productsById.get(String(id)), qty: Math.min(Math.max(parseInt(qty) || 0, 0), 10) }))
    .filter((l) => l.product && l.qty > 0)
  if (!lines.length) throw createError({ statusCode: 400, message: 'Sepette geçerli ürün yok' })

  const subtotal = lines.reduce((t, l) => t + l.product.price * l.qty, 0)
  const shipping = shippingFor(subtotal)
  const order = {
    no: 'DR' + Date.now().toString().slice(-9),
    date: new Date().toISOString(),
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: Math.round(subtotal * 100) / 100,
    shipping,
    total: Math.round((subtotal + shipping) * 100) / 100
  }
  db.orders.push(order)
  setResponseStatus(event, 201)
  return order
})
