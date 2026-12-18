// GET /api/search/suggest?q=sab  ->  arama kutusunun altındaki en fazla 6 öneri
import { suggest } from '../../utils/shop.js'

export default defineEventHandler((event) => {
  const q = String(getQuery(event).q || '').slice(0, 100)
  return suggest(q)
})
