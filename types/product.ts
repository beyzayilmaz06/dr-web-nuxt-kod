// Ürün ve yorum tipleri. Kaynak: server-api/data/catalog.json (Express API bu şekilde döndürür).

/** Katalogdaki bir ürün (kitap, elektronik, oyuncak ...) */
export interface Product {
  id: number
  code: string
  title: string
  /** Kitaplarda yazar, diğer ürünlerde boş */
  author: string
  /** Kitaplarda yayınevi, diğer ürünlerde marka adı */
  publisher: string
  /** publisher alanından üretilen marka/yayınevi adresi (ör. "can-yayinlari") */
  brandSlug?: string
  price: number
  /** İndirimli ürünlerde eski fiyat */
  oldPrice?: number
  rating: number
  ratingCount: number
  favCount: number
  /** Görsel adresi; boşsa arayüz çizilmiş bir kapak gösterir */
  image: string
  category: string
  sub: string
  /** Ürünün listelendiği "kategori" ve "kategori/alt-kategori" etiketleri */
  tags: string[]
  isNew: boolean
  freeShipping: boolean
  coverColor: string
  /** Kaç gün önce eklendi (En Yeniler sıralaması için) */
  addedDays: number
  /** Sadece kitaplarda: İnce Kapak, Ciltli ... */
  format?: string
  lang?: string
  year?: number
  color?: string
  kind?: 'book'
  preOrder?: boolean
  preRead?: boolean
  loan?: boolean
  /** API ekler: stokta yoksa true */
  soldOut?: boolean
}

/** Ürün kartı ve küçük listeler için yeterli olan alanlar */
export type ProductSummary = Pick<Product, 'id' | 'title' | 'author' | 'publisher' | 'price' | 'oldPrice' | 'image' | 'coverColor' | 'format' | 'kind'>

/** Ürün detay sayfasında seçilebilen varyant (kitapta kapak türü, diğer ürünlerde renk) */
export interface ProductVariant {
  id: string
  label: string
  /** Bu varyantın fiyat farkı (TL) */
  priceDiff: number
  inStock: boolean
}

/** Ürün yorumu. Örnek yorumlar JSON'dan (Express), kullanıcı yorumları Firestore "reviews" koleksiyonundan gelir */
export interface Review {
  id: string
  productId: number
  productTitle?: string
  /** Yorumu yazan kullanıcının Firebase uid'si (örnek yorumlarda yok) */
  uid?: string
  author: string
  rating: number
  title: string
  text: string
  createdAt: string
}

/** Yorum yazma formunun gönderdiği alanlar */
export type ReviewInput = Pick<Review, 'productId' | 'productTitle' | 'rating' | 'title' | 'text'>

/** Ürünün puan özeti (yorumlar listesinin üstünde) */
export interface ReviewSummary {
  average: number
  count: number
  /** 5 yıldızdan 1 yıldıza yorum sayıları */
  distribution: number[]
}
