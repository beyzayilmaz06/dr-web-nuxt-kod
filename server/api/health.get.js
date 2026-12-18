// GET /api/health  ->  sunucu çalışıyor mu? (RAM'deki veri sayıları ve çalışma süresi)
import { db } from '../utils/db.js'

export default defineEventHandler(() => ({
  ok: true,
  products: db.productsById.size,
  categories: db.categories.length,
  orders: db.orders.length,
  uptimeSeconds: Math.round(process.uptime())
}))
