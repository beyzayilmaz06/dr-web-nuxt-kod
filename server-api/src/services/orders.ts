// Sipariş tutarı hesaplama. Fiyatlar tarayıcıdan gelen değere değil SUNUCUDAKİ ürün verisine göre
// hesaplanır (güvenlik kuralı: istemciye güvenme). Sipariş Firestore'a tarayıcıdan, bu tutarla yazılır.
import type { OrderItem, OrderQuote, ShippingOption } from '../../../types'
import { shippingFor } from '../../../shared/shipping'
import { db } from '../db'

const round = (n: number): number => Math.round(n * 100) / 100

export function quoteOrder (lines: { productId: number; qty: number; variant?: string }[], shippingId: ShippingOption['id'] = 'standard'): OrderQuote | null {
  const items: (OrderItem & { listPrice: number })[] = []
  for (const line of lines.slice(0, 50)) {
    const p = db.productsById.get(line.productId)
    const qty = Math.min(Math.max(Math.trunc(line.qty) || 0, 0), 10)
    if (!p || qty === 0) continue
    items.push({ productId: p.id, title: p.title, image: p.image, price: p.price, listPrice: p.oldPrice ?? p.price, qty, variant: line.variant?.slice(0, 40) })
  }
  if (!items.length) return null
  const subtotal = round(items.reduce((t, i) => t + i.price * i.qty, 0))
  const listTotal = round(items.reduce((t, i) => t + i.listPrice * i.qty, 0))
  const option = db.shipping.find((s) => s.id === shippingId) ?? db.shipping[0]
  // Standart kargoda kademeli kural (sepet sayfasındaki çubukla aynı), diğerlerinde seçeneğin fiyatı
  const shippingPrice = !option || option.id === 'standard' ? shippingFor(subtotal) : option.price
  return {
    items: items.map(({ listPrice: _l, ...i }) => i),
    subtotal,
    listTotal,
    discount: round(listTotal - subtotal),
    shippingPrice,
    total: round(subtotal + shippingPrice)
  }
}
