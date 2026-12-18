// Ürün listesi iş mantığı: kategori/arama/marka/kampanyaya göre ürün havuzu, filtreler, sıralama, sayfalama
// ve filtre panelindeki seçenek sayıları (facets). Express route'ları bu fonksiyonları çağırır.
import type {
  Category, CategoryLink, FacetOption, ListingFacets, PageMeta, Product, ProductDetail, ProductFilters,
  ProductQuery, ProductVariant, Review, ReviewSummary, SearchSuggestion, SortKey
} from '../../../types'
import { db } from '../db'
import { norm } from '../utils/text'

/* ----------------------------- havuz ----------------------------- */

// Örnek veride stok bilgisi yok: her 17. ürünü "tükendi" sayıyoruz
export const withStock = (p: Product): Product => ({ ...p, soldOut: p.id % 17 === 0 })

/** Kelimelerin hepsi başlık/yazar/yayınevinde geçen ürünler */
export function search (q: string): Product[] {
  const words = norm(q).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return db.catalog.filter((p) => {
    const hay = norm(`${p.title} ${p.author} ${p.publisher}`)
    return words.every((w) => hay.includes(w))
  })
}

/** Arama kutusunun altındaki öneriler (en fazla 6, aynı adlı ürün bir kez) */
export function suggest (q: string, limit = 6): SearchSuggestion[] {
  if (norm(q).trim().length < 2) return []
  const seen = new Set<string>()
  return search(q)
    .filter((p) => !seen.has(p.title) && seen.add(p.title))
    .slice(0, limit)
    .map(({ id, title, author, publisher }) => ({ id, title, author, publisher }))
}

export const findCategory = (slug: string): Category | undefined => db.categories.find((c) => c.slug === slug)

/** Kategori (ve varsa alt kategori) ürünleri. Alt kategoride ürün yoksa kategorinin tümü */
export function categoryPool (catSlug: string, sub = ''): Product[] {
  const all = db.catalog.filter((p) => p.category === catSlug || p.tags.includes(catSlug))
  if (!sub) return all
  const inSub = all.filter((p) => (p.tags.length ? p.tags.includes(`${catSlug}/${sub}`) : p.sub === sub))
  return inSub.length ? inSub : all
}

export function campaignPool (slug: string): Product[] | null {
  const c = db.campaigns.find((x) => x.slug === slug)
  if (!c) return null
  const { tag, q, discounted } = c.filter
  if (q) return search(q)
  if (discounted) return db.catalog.filter((p) => p.oldPrice && p.oldPrice > p.price)
  return tag ? db.catalog.filter((p) => p.tags.includes(tag) || p.category === tag) : []
}

/** Sorguya göre ürün havuzu: arama > kampanya > marka > kategori > tüm katalog */
export function poolFor (query: ProductQuery): Product[] {
  let pool: Product[]
  if (query.q) {
    pool = search(query.q)
    if (query.kat) pool = pool.filter((p) => p.category === query.kat)
  } else if (query.campaign) pool = campaignPool(query.campaign) ?? []
  else if (query.brand) pool = db.catalog.filter((p) => p.brandSlug === query.brand)
  else if (query.category) pool = categoryPool(query.category, query.sub)
  else pool = db.catalog
  if (query.discounted) pool = pool.filter((p) => p.oldPrice && p.oldPrice > p.price)
  return pool.map(withStock)
}

/* ----------------------------- filtreler ----------------------------- */

export const PRICE_RANGES = [
  { id: '0-200', name: '0 TL - 200 TL' },
  { id: '200-500', name: '200 TL - 500 TL' },
  { id: '500-1000', name: '500 TL - 1000 TL' },
  { id: '1000-2000', name: '1000 TL - 2000 TL' },
  { id: '2000-', name: '2000 TL ve Üzeri' }
]
const ADDED_DAYS = [7, 30, 90, 180]

export function inPriceRange (price: number, f: Pick<ProductFilters, 'minPrice' | 'maxPrice' | 'priceRange'>): boolean {
  if (f.minPrice !== null && price < f.minPrice) return false
  if (f.maxPrice !== null && price > f.maxPrice) return false
  if (f.priceRange) {
    const [lo = 0, hi = Infinity] = f.priceRange.split('-').map((x) => (x === '' ? Infinity : Number(x)))
    if (price < lo || price >= hi) return false
  }
  return true
}

const has = <T>(list: T[] | undefined, v: T | undefined): boolean => !list?.length || (v !== undefined && list.includes(v))

export function applyFilters (pool: Product[], f: Partial<ProductFilters>): Product[] {
  // Bulunan ürünlerin hepsi tükenmişse boş sayfa yerine onları göster
  const allSoldOut = pool.length > 0 && pool.every((p) => p.soldOut)
  const price = { minPrice: f.minPrice ?? null, maxPrice: f.maxPrice ?? null, priceRange: f.priceRange ?? '' }
  return pool.filter((p) =>
    (f.showSoldOut || allSoldOut || !p.soldOut) &&
    has(f.publishers, p.publisher) && has(f.authors, p.author) &&
    has(f.formats, p.format) && has(f.langs, p.lang) && has(f.years, p.year) && has(f.colors, p.color) &&
    has(f.ratings, p.rating) && (!f.added || p.addedDays <= f.added) &&
    (!f.preOrder || p.preOrder) && (!f.loan || p.loan) && (!f.freeShipping || p.freeShipping) &&
    (!f.priceDrop || p.oldPrice) && (!f.preRead || p.preRead) &&
    inPriceRange(p.price, price)
  )
}

const SORTERS: Record<Exclude<SortKey, 'popular'>, (a: Product, b: Product) => number> = {
  recommended: (a, b) => (b.rating * 1000 + b.favCount) - (a.rating * 1000 + a.favCount),
  newest: (a, b) => (a.addedDays - b.addedDays) || (b.id - a.id),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  reviews: (a, b) => b.ratingCount - a.ratingCount
}

/** popular: verideki sıra (D&R'ın çok satan sırası) korunur */
export function sortProducts (list: Product[], sort: SortKey = 'popular'): Product[] {
  return sort === 'popular' ? list : [...list].sort(SORTERS[sort])
}

/* ----------------------------- facets ----------------------------- */

const countBy = (list: Product[], key: 'publisher' | 'author' | 'format' | 'lang' | 'color'): FacetOption[] => {
  const map = new Map<string, number>()
  list.forEach((p) => {
    const v = p[key]
    if (v) map.set(v, (map.get(v) ?? 0) + 1)
  })
  return [...map].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}

export function facetsFor (pool: Product[], isBook: boolean): ListingFacets {
  const years = new Map<number, number>()
  pool.forEach((p) => { if (p.year) years.set(p.year, (years.get(p.year) ?? 0) + 1) })
  const empty = { minPrice: null, maxPrice: null }
  return {
    isBook,
    publishers: countBy(pool, 'publisher'),
    authors: isBook ? countBy(pool, 'author') : [],
    formats: isBook ? countBy(pool, 'format') : [],
    langs: isBook ? countBy(pool, 'lang') : [],
    years: isBook ? [...years].map(([name, count]) => ({ name, count })).sort((a, b) => b.name - a.name) : [],
    colors: isBook ? [] : countBy(pool, 'color'),
    added: isBook ? ADDED_DAYS.map((d) => ({ name: d, count: pool.filter((p) => p.addedDays <= d).length })).filter((a) => a.count) : [],
    ratings: [5, 4, 3, 2, 1].map((r) => ({ name: r, count: pool.filter((p) => p.rating === r).length })).filter((r) => r.count),
    prices: PRICE_RANGES.map((r) => ({ ...r, count: pool.filter((p) => inPriceRange(p.price, { ...empty, priceRange: r.id })).length })).filter((r) => r.count)
  }
}

/** Kitap kategorileri (ilk 4 kategori) ve kitap aramalarında Yayınevi/Yazar/Format filtreleri gösterilir */
export function isBookListing (query: ProductQuery, pool: Product[]): boolean {
  const slug = query.category || query.kat
  if (slug) return (findCategory(slug)?.id ?? 99) <= 4
  return pool.filter((p) => p.format).length >= pool.length / 2
}

/* ----------------------------- liste (filtre + sıralama + sayfalama) ----------------------------- */

export interface ProductListResult {
  items: Product[]
  meta: PageMeta & { facets: ListingFacets }
}

export function listProducts (query: ProductQuery): ProductListResult {
  const pool = poolFor(query)
  const filtered = sortProducts(applyFilters(pool, query), query.sort)
  const limit = query.limit ?? 24
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(query.page ?? 1, totalPages)
  return {
    items: filtered.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total, totalPages, facets: facetsFor(pool, isBookListing(query, pool)) }
  }
}

/** Aramada kategorilere göre sonuç sayıları (sol paneldeki "Tüm Kategoriler") */
export function searchCategories (q: string): { slug: string; title: string; count: number }[] {
  const hits = search(q)
  return db.categories
    .map((c) => ({ slug: c.slug, title: c.title, count: hits.filter((p) => p.category === c.slug).length }))
    .filter((c) => c.count)
}

/* ----------------------------- ürün detay ----------------------------- */

function subOf (category: Category | undefined, subSlug: string): CategoryLink | null {
  for (const col of category?.columns ?? []) {
    const l = col.links.find((x) => x.slug === subSlug)
    if (l) return l
  }
  return null
}

/** Kitapta kapak türleri, diğer ürünlerde renk seçenekleri (örnek veri: ürün id'sinden üretilir) */
function variantsFor (p: Product): ProductVariant[] {
  if (p.format) {
    return [
      { id: 'ince', label: 'İnce Kapak', priceDiff: 0, inStock: true },
      { id: 'ciltli', label: 'Ciltli', priceDiff: Math.round(p.price * 0.35), inStock: p.id % 3 !== 0 },
      { id: 'ekitap', label: 'e-Kitap', priceDiff: -Math.round(p.price * 0.4), inStock: true }
    ]
  }
  const colors = ['Siyah', 'Beyaz', 'Mavi', 'Kırmızı']
  return colors.slice(0, 2 + (p.id % 3)).map((c, i) => ({ id: `renk-${i}`, label: p.color && i === 0 ? p.color : c, priceDiff: 0, inStock: (p.id + i) % 5 !== 0 }))
}

function descriptionFor (p: Product): string {
  if (p.format) {
    return `${p.title}, ${p.author || 'yazarı'} imzasını taşıyan ve ${p.publisher} tarafından yayımlanan bir eser. ` +
      `${p.year ? p.year + ' baskısı, ' : ''}${p.format} olarak ${p.lang || 'Türkçe'} dilinde sunulmaktadır. ` +
      'Bu açıklama örnek projede otomatik üretilmiştir.'
  }
  return `${p.publisher} markasının ${p.title} ürünü. Orijinal ürün, 2 yıl garanti. Bu açıklama örnek projede otomatik üretilmiştir.`
}

export function getProduct (id: number): ProductDetail | null {
  const raw = db.productsById.get(id)
  if (!raw) return null
  const product = withStock(raw)
  const category = findCategory(product.category || 'kitap')
  const brand = product.brandSlug ? db.brands.find((b) => b.slug === product.brandSlug) : undefined
  return {
    product,
    category: category ? { id: category.id, slug: category.slug, title: category.title } : null,
    sub: subOf(category, product.sub),
    brand: brand ? { slug: brand.slug, name: brand.name } : null,
    // Galeri: örnek veride tek görsel var; arayüz 4 farklı açı gibi gösterir (renk tonlarıyla)
    gallery: [product.image, product.image, product.image, product.image],
    variants: variantsFor(product),
    description: descriptionFor(product)
  }
}

/** Benzer ürünler: aynı kategoriden 10 ürün (her açılışta aynı) */
export function getSimilar (id: number, limit = 10): Product[] | null {
  const product = db.productsById.get(id)
  if (!product) return null
  const pool = db.catalog.filter((p) => p.category === (product.category || 'kitap') && p.id !== product.id)
  const start = (id % 100) % Math.max(1, pool.length - limit)
  return pool.slice(start, start + limit).map(withStock)
}

export function getReviews (id: number): { items: Review[]; summary: ReviewSummary } | null {
  if (!db.productsById.has(id)) return null
  const items = db.reviews.filter((r) => r.productId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const count = items.length
  const average = count ? Math.round((items.reduce((t, r) => t + r.rating, 0) / count) * 10) / 10 : 0
  return { items, summary: { average, count, distribution: [5, 4, 3, 2, 1].map((s) => items.filter((r) => r.rating === s).length) } }
}
