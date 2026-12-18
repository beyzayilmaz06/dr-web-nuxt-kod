// "Veritabanı" katmanı: data/ klasöründeki JSON dosyaları sunucu açılırken BİR KEZ okunur ve RAM'de tutulur.
// API uçları veriyi her istekte diskten okumaz, buradaki hazır nesnelerden cevap verir.
// Gerçek bir projede bunun yerine MongoDB / PostgreSQL bağlantısı olurdu.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Banner, Brand, Campaign, Category, DiscoverItem, FaqGroup, FooterData, HomeExtras, InfoPageContent,
  Product, Review, ShippingOption, StoreEvent, AnnouncementBar
} from '../../types'
import { slugify } from './utils/text'

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
const load = <T>(file: string): T => JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8')) as T

/** Ana sayfa vitrin listeleri (products.json) */
export interface HomeProducts {
  forYou: Product[]
  trendBooks: Product[]
  bestSellers: Product[]
  deals: Product[]
  trendCovers: Product[]
  showcaseTabs: string[]
  showcase: Record<string, Product[]>
  newest: Product[]
  perfumes: Product[]
  shelf: Product[]
  featured: Product[]
  manga: Product[]
  weeklyDeals: Product[]
}

/** Kategori vitrin sayfası ham verisi: kısa olsun diye diziler (tuple) halinde yazıldı */
export type LandingRaw = Record<string, {
  cats?: [string, string][]
  featured?: [string, string, string][]
  slides?: [string, string, string, string, string, string?][]
  wide?: [string, string, string, string, string][]
  four?: [string, string, string, string, string][]
  tiles?: [string, string, string, string][]
  three?: [string, string, string, string][]
  three2?: [string, string, string, string][]
  sections?: [string, string, string][]
  lists?: [string, string, string, string?, string?][]
}>

export interface SiteRaw {
  announcement: string
  topLinks: string[]
  announcementBars: AnnouncementBar[]
}

export interface FooterRaw extends Omit<FooterData, 'columns'> {
  columns: { title: string; links: string[] }[]
}

const brands = load<Omit<Brand, 'productCount'>[]>('brands.json')
const brandByName = new Map(brands.map((b) => [b.name, b.slug]))

// Ürünlere marka adresi eklenir (marka sayfasına link vermek için)
const withBrand = (p: Product): Product => {
  const slug = brandByName.get(p.publisher)
  return slug ? { ...p, brandSlug: slug } : p
}

const catalog = load<Product[]>('catalog.json').map(withBrand)
const homeProducts = load<HomeProducts>('products.json')

// Ürünleri id ile hızlı bulmak için dizin (Map): katalog + ana sayfa listelerindeki ürünler
const productsById = new Map<number, Product>()
catalog.forEach((p) => productsById.set(p.id, p))
const walk = (x: unknown): void => {
  if (Array.isArray(x)) x.forEach(walk)
  else if (x && typeof x === 'object') {
    if ('id' in x && 'price' in x) {
      const p = x as Product
      if (!productsById.has(p.id)) productsById.set(p.id, withBrand(p))
    } else Object.values(x).forEach(walk)
  }
}
walk(homeProducts)

export const db = {
  catalog,
  productsById,
  homeProducts,
  brands,
  categories: load<Category[]>('categories.json'),
  campaigns: load<Omit<Campaign, 'to'>[]>('campaigns.json'),
  slides: load<Banner[]>('slides.json'),
  discover: load<DiscoverItem[]>('discover.json'),
  events: load<{ id: number; events: StoreEvent[] }[]>('events.json'),
  home: load<HomeExtras>('home.json'),
  landing: load<LandingRaw>('landing.json'),
  pages: load<Record<string, InfoPageContent>>('pages.json'),
  site: load<SiteRaw>('site.json'),
  footer: load<FooterRaw>('footer.json'),
  reviews: load<Review[]>('reviews.json'),
  shipping: load<ShippingOption[]>('shipping.json'),
  faq: load<FaqGroup[]>('faq.json')
}

export { slugify }
