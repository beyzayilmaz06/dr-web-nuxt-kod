// Katalog tipleri: kategori, marka, kampanya, banner ve listeleme cevapları.
import type { RouteTarget, SortKey } from './common'
import type { Product, ProductVariant } from './product'

export interface CategoryLink {
  label: string
  slug: string
}

export interface CategoryColumn {
  title: string
  links: CategoryLink[]
}

/** Ana kategori (menüdeki KİTAP, ELEKTRONİK ...) */
export interface Category {
  id: number
  /** Menüde görünen büyük harfli ad (satır sonu içerebilir) */
  label: string
  title: string
  slug: string
  columns: CategoryColumn[]
}

/** Kategori listesi için kısa hali */
export type CategorySummary = Pick<Category, 'id' | 'slug' | 'title'> & { productCount: number }

/** Marka veya yayınevi */
export interface Brand {
  slug: string
  name: string
  /** "brand" = marka, "publisher" = yayınevi */
  type: 'brand' | 'publisher'
  description: string
  color: string
  productCount: number
}

/** Kampanya (D&R Güncel Kampanyalar) */
export interface Campaign {
  slug: string
  title: string
  subtitle: string
  color: string
  /** Kampanyanın ürünlerini seçen etiket ya da arama */
  filter: { tag?: string; q?: string; discounted?: boolean }
  to: RouteTarget
  endsAt: string
  productCount?: number
}

/** Ana sayfa slider görseli */
export interface Banner {
  id: number
  title: string
  banner: string
  color: string
  to: RouteTarget
}

/** Filtre panelindeki bir seçenek ve o seçenekteki ürün sayısı */
export interface FacetOption<T = string> {
  name: T
  count: number
}

/** Sol paneldeki filtre seçimleri */
export interface ProductFilters {
  publishers: string[]
  authors: string[]
  formats: string[]
  langs: string[]
  years: number[]
  colors: string[]
  ratings: number[]
  /** Son kaç günde eklenenler (0 = hepsi) */
  added: number
  minPrice: number | null
  maxPrice: number | null
  /** Hazır fiyat aralığı ("200-500", "2000-") */
  priceRange: string
  preOrder: boolean
  loan: boolean
  freeShipping: boolean
  priceDrop: boolean
  preRead: boolean
  showSoldOut: boolean
}

/** Express /api/products, /api/search, /api/brands/:slug/products sorgu parametreleri */
export interface ProductQuery extends Partial<ProductFilters> {
  category?: string
  sub?: string
  q?: string
  /** Aramada kategori kısıtı */
  kat?: string
  brand?: string
  campaign?: string
  discounted?: boolean
  sort?: SortKey
  page?: number
  limit?: number
}

/** Filtre panelinde gösterilecek seçenekler (sunucu, listedeki ürünlerden sayar) */
export interface ListingFacets {
  publishers: FacetOption[]
  authors: FacetOption[]
  formats: FacetOption[]
  langs: FacetOption[]
  years: FacetOption<number>[]
  colors: FacetOption[]
  added: FacetOption<number>[]
  ratings: FacetOption<number>[]
  prices: (FacetOption & { id: string })[]
  /** Kitap kategorisi mi (Yayınevi/Yazar/Format filtreleri sadece kitaplarda) */
  isBook: boolean
}

/** Kategori/arama sayfası cevabı. mode: list = ürün listesi, landing = kategori vitrini, search = arama */
export interface ListingResponse {
  mode: 'list' | 'landing' | 'search'
  category: Category | null
  subLabel: string
  /** mode = landing iken vitrin verisi */
  landing?: Landing
  /** Aramada kategorilere göre sonuç sayıları */
  searchCats?: { slug: string; title: string; count: number }[]
}

/** Kategori vitrin sayfasındaki kutular */
export interface LandingBox {
  title: string
  subtitle?: string
  to: string
  color: string
  productImage: string
}

export interface Landing {
  cats: { label: string; to: string }[]
  featured: { label: string; to: string; product: Product | null }[]
  slides: (LandingBox & { id: number; banner?: string })[]
  wide: LandingBox[]
  four: LandingBox[]
  tiles: LandingBox[]
  three: LandingBox[]
  three2: LandingBox[]
  sections: { title: string; to: string; products: Product[] }[]
  listsBefore: LandingList[]
  listsAfter: LandingList[]
}

export interface LandingList {
  key: number
  title: string
  to: string
  products: Product[]
  cover: { title: string; color: string; productImage: string } | null
}

/** Ürün detay cevabı */
export interface ProductDetail {
  product: Product
  category: Pick<Category, 'id' | 'slug' | 'title'> | null
  sub: CategoryLink | null
  brand: Pick<Brand, 'slug' | 'name'> | null
  /** Galeri görselleri (ilk görsel ürün görseli) */
  gallery: string[]
  variants: ProductVariant[]
  description: string
}

