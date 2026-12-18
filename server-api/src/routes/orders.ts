// Sipariş tutarı:
//   POST /api/orders/quote  { items: [{ productId, qty, variant? }], shipping: 'standard' }
// Sunucu fiyatları kendi verisinden hesaplar; sipariş Firestore'a bu tutarla yazılır.
import { Router } from 'express'
import type { ApiResponse, OrderQuote, ShippingOption } from '../../../types'
import { quoteOrder } from '../services/orders'
import { badRequest } from '../utils/http'

export const ordersRouter = Router()

interface QuoteBody {
  items?: unknown
  shipping?: unknown
}

ordersRouter.post('/orders/quote', (req, res) => {
  const body = (req.body ?? {}) as QuoteBody
  const raw = Array.isArray(body.items) ? body.items : []
  const lines = raw
    .filter((x): x is { productId: unknown; qty: unknown; variant?: unknown } => typeof x === 'object' && x !== null)
    .map((x) => ({ productId: Number(x.productId), qty: Number(x.qty), variant: typeof x.variant === 'string' ? x.variant : undefined }))
  const shipping = (['standard', 'express', 'store'] as const).find((s) => s === body.shipping) ?? 'standard'
  const quote = quoteOrder(lines, shipping as ShippingOption['id'])
  if (!quote) throw badRequest('Sepette geçerli ürün yok')
  const result: ApiResponse<OrderQuote> = { data: quote }
  res.json(result)
})
