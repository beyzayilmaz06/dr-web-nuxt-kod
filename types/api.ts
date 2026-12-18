import type { ListingFacets } from './catalog'

// Express API'nin bütün cevapları aynı zarfla döner: { data, meta? } ya da hata için { error }.

/** Sayfalama bilgisi */
export interface PageMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

/** Başarılı cevap */
export interface ApiResponse<T, M = undefined> {
  data: T
  meta?: M
}

/** Sayfalı liste cevabı (ör. /api/products?page=2) */
export type Paginated<T> = ApiResponse<T[], PageMeta & { facets?: ListingFacets }>

/** Hata cevabı: tutarlı hata kodları (400, 404, 429 ...) */
export interface ApiError {
  error: {
    status: number
    code: 'BAD_REQUEST' | 'NOT_FOUND' | 'FORBIDDEN' | 'TOO_MANY_REQUESTS' | 'PAYLOAD_TOO_LARGE' | 'METHOD_NOT_ALLOWED' | 'INTERNAL'
    message: string
  }
}

/** Arama kutusu önerisi */
export interface SearchSuggestion {
  id: number
  title: string
  author: string
  publisher: string
}
