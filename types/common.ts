// Ortak küçük tipler: bağlantı hedefi ve sıralama seçenekleri.

/** Bir bağlantının gideceği yer: düz adres ("/kategori/kitap") ya da adres + sorgu ({ path: '/arama', query: { q: 'roman' } }) */
export type RouteTarget = string | { path: string; query?: Record<string, string> }

/** Ürün listelerinde kullanılabilen sıralamalar */
export type SortKey = 'popular' | 'recommended' | 'newest' | 'price-asc' | 'price-desc' | 'reviews'
