// GET /api/products?discounted=1&limit=20  ->  ürün listesi (sepetteki "Süper Fırsatlar" şeridi bunu kullanır)
import { listProducts } from '../../utils/shop.js'

export default defineEventHandler((event) => {
  const { discounted, limit } = getQuery(event)
  return listProducts({ discounted: discounted === '1', limit })
})
