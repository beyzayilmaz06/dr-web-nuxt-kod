// GET /api/listing?category=kitap&sub=roman     ->  kategori / alt kategori sayfası
// GET /api/listing?q=sabahattin&kat=kitap       ->  arama sonuçları
// Cevaptaki "mode": list | landing (kategori vitrini) | campaigns | search | notFound
import { getListing } from '../utils/shop.js'

export default defineEventHandler((event) => {
  const { category = '', sub = '', q = '', kat = '' } = getQuery(event)
  const result = getListing({ category: String(category), sub: String(sub), q: String(q).trim().slice(0, 100), kat: String(kat) })
  if (result.mode === 'notFound') throw createError({ statusCode: 404, message: 'Kategori bulunamadı' })
  return result
})
