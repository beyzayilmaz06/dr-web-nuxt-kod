// Site geneli veriler (header, menü, footer, ana sayfa, bilgi sayfaları).
import type { RouteTarget } from './common'
import type { Banner, Category } from './catalog'
import type { Product } from './product'

export interface AnnouncementBar {
  src: string
  to: string
  bg: string
  bgRight?: string
  alt: string
}

export interface FooterColumn {
  title: string
  to: RouteTarget
  links: { label: string; to: RouteTarget }[]
}

export interface FooterContact {
  icon: string
  label: string
  /** Site içi adres */
  to?: string
  /** Telefon gibi dış bağlantı (tel:...) */
  href?: string
  img: string
}

export interface FooterData {
  columns: FooterColumn[]
  contact: FooterContact[]
  social: string[]
  payments: string[]
}

/** /api/site cevabı: her sayfada ortak veri */
export interface SiteData {
  announcement: string
  announcementBars: AnnouncementBar[]
  topLinks: { label: string; to: RouteTarget }[]
  categories: Category[]
  footer: FooterData
}

export interface DiscoverItem {
  id: number
  label: string
  image: string
  to: RouteTarget
  color: string
}

/** Ana sayfa etkinlik şeridindeki etkinlik */
export interface StoreEvent {
  name: string
  place: string
  date: string
}

/** Mağaza Etkinlikleri sayfasındaki etkinlik (imza günü, söyleşi ...) */
export interface StoreEventDetail {
  type: string
  name: string
  store: string
  date: string
  time: string
}

/** Ana sayfa vitrin verisi (home.json) */
export interface HomeExtras {
  heroBackground: string
  dealBackground: string
  brands: { title: string; background: string; to: RouteTarget; items: [string, string, RouteTarget][] }
  perfumeBanner: { image: string; to: RouteTarget }
  stories: [string, string, RouteTarget][]
  tiles: [string, string, RouteTarget][][]
}

/** /api/home cevabı */
export interface HomeData {
  slides: Banner[]
  deals: Product[]
  discover: DiscoverItem[]
  events: { id: number; events: StoreEvent[] }[]
  home: HomeExtras
  trendCovers: Product[]
  showcaseTabs: string[]
  showcase: Record<string, Product[]>
  lists: Record<'forYou' | 'newest' | 'perfumes' | 'manga' | 'shelf' | 'featured' | 'toys' | 'weeklyDeals', Product[]>
  brandProducts: Product[]
}

export interface StoreInfo {
  name: string
  city: string
  address: string[]
  note?: string
  phone: string
}

export interface InfoPageContent {
  title: string
  body: string[]
  list?: 'brands' | 'publishers' | 'authors' | 'events' | 'stores' | 'giftcards'
  stores?: StoreInfo[]
  events?: StoreEventDetail[]
}

/** /api/pages/:slug cevabı */
export interface InfoPage {
  page: InfoPageContent
  names: { name: string; count: number }[]
  featured: string[]
}

/** Sık sorulan soru */
export interface FaqItem {
  question: string
  answer: string
}

export interface FaqGroup {
  title: string
  items: FaqItem[]
}
