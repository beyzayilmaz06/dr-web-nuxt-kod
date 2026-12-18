// GET /api/products/20001  ->  tek ürün + kategorisi + benzer ürünler (ürün detay sayfası)
import { getProduct } from '../../utils/shop.js'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  // Girdi kontrolü: id sadece rakam olabilir
  if (!/^\d{1,12}$/.test(String(id))) throw createError({ statusCode: 400, message: 'Geçersiz ürün numarası' })
  const result = getProduct(id)
  if (!result) throw createError({ statusCode: 404, message: 'Ürün bulunamadı' })
  return result
})
