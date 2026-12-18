// GET /api/pages/yazarlar  ->  bilgi sayfası (metin, mağazalar, etkinlikler veya A-Z isim listesi)
import { getInfoPage } from '../../utils/shop.js'

export default defineEventHandler((event) => {
  const slug = String(getRouterParam(event, 'slug') || '')
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) throw createError({ statusCode: 400, message: 'Geçersiz sayfa adı' })
  const result = getInfoPage(slug)
  if (!result) throw createError({ statusCode: 404, message: 'Sayfa bulunamadı' })
  return result
})
