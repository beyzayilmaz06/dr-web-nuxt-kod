// Katalog uçları:
//   GET /api/categories               bütün kategoriler (ürün sayılarıyla)
//   GET /api/categories/:slug         tek kategori ve alt kategorileri
//   GET /api/listing?category=&sub=   kategori sayfasının türü (vitrin / liste) ve başlığı
//   GET /api/products                 ürün listesi: FİLTRE + SIRALAMA + SAYFALAMA
//   GET /api/products/:id             ürün detay (varyantlar, galeri, açıklama)
//   GET /api/products/:id/similar     benzer ürünler
//   GET /api/products/:id/reviews     ürün yorumları ve puan dağılımı
//   GET /api/search?q=                arama sonuçları: FİLTRE + SIRALAMA + SAYFALAMA
//   GET /api/search/suggest?q=        arama kutusu önerileri
import { Router } from 'express'
import type { ApiResponse, Category, CategorySummary, ListingResponse, Paginated, Product, ProductDetail, ReviewSummary, SearchSuggestion } from '../../../types'
import { db } from '../db'
import { getListingMeta } from '../services/landing'
import { categoryPool, findCategory, getProduct, getReviews, getSimilar, listProducts, searchCategories, suggest } from '../services/products'
import { badRequest, notFound, qString } from '../utils/http'
import { parseProductQuery } from '../utils/query'

export const catalogRouter = Router()

catalogRouter.get('/categories', (_req, res) => {
  const body: ApiResponse<CategorySummary[]> = {
    data: db.categories.map((c) => ({ id: c.id, slug: c.slug, title: c.title, productCount: categoryPool(c.slug).length }))
  }
  res.json(body)
})

catalogRouter.get('/categories/:slug', (req, res) => {
  const category = findCategory(req.params.slug)
  if (!category) throw notFound('Kategori bulunamadı')
  const body: ApiResponse<Category> = { data: category }
  res.json(body)
})

catalogRouter.get('/listing', (req, res) => {
  const meta = getListingMeta({ category: qString(req.query.category, 60), sub: qString(req.query.sub, 80), q: qString(req.query.q) })
  if (!meta) throw notFound('Kategori bulunamadı')
  const body: ApiResponse<ListingResponse> = { data: meta }
  res.json(body)
})

catalogRouter.get('/products', (req, res) => {
  const query = parseProductQuery(req)
  if (query.category && !findCategory(query.category)) throw notFound('Kategori bulunamadı')
  const { items, meta } = listProducts(query)
  const body: Paginated<Product> = { data: items, meta }
  res.json(body)
})

// Girdi kontrolü: id sadece rakam olabilir
const productId = (raw: string): number => {
  if (!/^\d{1,12}$/.test(raw)) throw badRequest('Geçersiz ürün numarası')
  return Number(raw)
}

catalogRouter.get('/products/:id', (req, res) => {
  const detail = getProduct(productId(req.params.id))
  if (!detail) throw notFound('Ürün bulunamadı')
  const body: ApiResponse<ProductDetail> = { data: detail }
  res.json(body)
})

catalogRouter.get('/products/:id/similar', (req, res) => {
  const list = getSimilar(productId(req.params.id))
  if (!list) throw notFound('Ürün bulunamadı')
  const body: ApiResponse<Product[]> = { data: list }
  res.json(body)
})

catalogRouter.get('/products/:id/reviews', (req, res) => {
  const result = getReviews(productId(req.params.id))
  if (!result) throw notFound('Ürün bulunamadı')
  const body: ApiResponse<typeof result.items, ReviewSummary> = { data: result.items, meta: result.summary }
  res.json(body)
})

catalogRouter.get('/search', (req, res) => {
  const query = parseProductQuery(req)
  if (!query.q) throw badRequest('Arama kelimesi (q) gerekli')
  const { items, meta } = listProducts(query)
  const body: Paginated<Product> & { searchCats: ReturnType<typeof searchCategories> } = { data: items, meta, searchCats: searchCategories(query.q) }
  res.json(body)
})

catalogRouter.get('/search/suggest', (req, res) => {
  const body: ApiResponse<SearchSuggestion[]> = { data: suggest(qString(req.query.q)) }
  res.json(body)
})
