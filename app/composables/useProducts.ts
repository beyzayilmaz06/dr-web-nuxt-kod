// Composable: Filtreli/sıralı/sayfalı ürün listesi (kategori, arama, marka, kampanya sayfaları).
// Filtreler ADRESTE (query) tutulur: /kategori/kitap/roman?sort=price-asc&publishers=Can+Yayınları&sayfa=2
// Böylece SSR sayfa filtreli olarak gelir, link paylaşılabilir, geri tuşu çalışır.
// Veri: catalog store -> Express GET {path}?...
import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import type { ProductFilters, ProductQuery, SortKey } from '#types'
import { useCatalogStore, emptyFacets } from '~/stores/catalog'

export const PAGE_SIZE = 24

export const emptyFilters = (): ProductFilters => ({
  publishers: [], authors: [], formats: [], langs: [], years: [], colors: [], ratings: [],
  added: 0, minPrice: null, maxPrice: null, priceRange: '',
  preOrder: false, loan: false, freeShipping: false, priceDrop: false, preRead: false, showSoldOut: false
})

const LIST_KEYS = ['publishers', 'authors', 'formats', 'langs', 'colors'] as const
const NUM_LIST_KEYS = ['years', 'ratings'] as const
const BOOL_KEYS = ['preOrder', 'loan', 'freeShipping', 'priceDrop', 'preRead', 'showSoldOut'] as const

type RouteQuery = Record<string, string | null | (string | null)[] | undefined>
const list = (v: RouteQuery[string]): string[] => (Array.isArray(v) ? v : v ? [v] : []).filter((x): x is string => !!x)
const one = (v: RouteQuery[string]): string => list(v)[0] ?? ''

/** Adres sorgusu -> filtre nesnesi */
export function filtersFromQuery (q: RouteQuery): ProductFilters {
  const f = emptyFilters()
  LIST_KEYS.forEach((k) => { f[k] = list(q[k]) })
  NUM_LIST_KEYS.forEach((k) => { f[k] = list(q[k]).map(Number).filter(Number.isFinite) })
  BOOL_KEYS.forEach((k) => { f[k] = one(q[k]) === '1' })
  f.added = Number(one(q.added)) || 0
  f.minPrice = one(q.minPrice) ? Number(one(q.minPrice)) : null
  f.maxPrice = one(q.maxPrice) ? Number(one(q.maxPrice)) : null
  f.priceRange = one(q.priceRange)
  return f
}

/** Filtre nesnesi -> adres sorgusu (boş olanlar yazılmaz) */
export function filtersToQuery (f: ProductFilters): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {}
  LIST_KEYS.forEach((k) => { if (f[k].length) out[k] = f[k] })
  NUM_LIST_KEYS.forEach((k) => { if (f[k].length) out[k] = f[k].map(String) })
  BOOL_KEYS.forEach((k) => { if (f[k]) out[k] = '1' })
  if (f.added) out.added = String(f.added)
  if (f.minPrice !== null) out.minPrice = String(f.minPrice)
  if (f.maxPrice !== null) out.maxPrice = String(f.maxPrice)
  if (f.priceRange) out.priceRange = f.priceRange
  return out
}

const SORTS: SortKey[] = ['popular', 'recommended', 'newest', 'price-asc', 'price-desc', 'reviews']

/**
 * @param path   API yolu: '/products', '/search', '/brands/samsung/products' ...
 * @param base   Sayfaya özel sabit sorgu ({ category, sub } veya { q, kat })
 * @param enabled  false iken istek atılmaz (ör. kategori vitrin sayfasında ürün listesi yok)
 */
export async function useProducts (path: ComputedRef<string>, base: ComputedRef<ProductQuery>, enabled: () => boolean = () => true) {
  const route = useRoute()
  const router = useRouter()
  const catalog = useCatalogStore()

  const filters = computed(() => filtersFromQuery(route.query))
  const sort = computed<SortKey>(() => {
    const s = one(route.query.sort) as SortKey
    return SORTS.includes(s) ? s : 'popular'
  })
  const page = computed(() => Math.max(1, Number(one(route.query.sayfa)) || 1))
  const query = computed<ProductQuery>(() => ({ ...base.value, ...filters.value, sort: sort.value, page: page.value, limit: PAGE_SIZE }))

  // SSR'da sunucuda çekilir; adres (filtre/sıralama/sayfa) değişince yeniden çekilir
  const { data, status, error, refresh } = await useAsyncData(
    () => `products:${path.value}:${JSON.stringify(query.value)}`,
    () => (enabled() ? catalog.fetchProducts(path.value, query.value) : Promise.resolve(null)),
    { watch: [query] }
  )

  const items = computed(() => data.value?.items ?? [])
  const meta = computed(() => data.value?.meta ?? { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1, facets: emptyFacets() })
  const facets = computed(() => meta.value.facets)
  /** Sadece aramada: sonuç bulunan kategoriler */
  const searchCats = computed(() => data.value?.searchCats ?? null)

  /** Adresi güncelle (filtre değişince 1. sayfaya dön) */
  const push = (next: Record<string, string | string[] | undefined>) => router.push({ query: next })
  const keep = () => {
    const q: Record<string, string | string[]> = {}
    Object.entries(route.query).forEach(([k, v]) => { const l = list(v); if (l.length) q[k] = l.length === 1 ? (l[0] as string) : l })
    return q
  }
  const extra = () => {
    const q = keep()
    const out: Record<string, string | string[]> = {}
    ;['q', 'kat'].forEach((k) => { const v = q[k]; if (v) out[k] = v })
    return out
  }

  return {
    items, meta, facets, searchCats, filters, sort, page, status, error, refresh,
    setFilters: (f: ProductFilters) => push({ ...extra(), ...filtersToQuery(f), sort: sort.value === 'popular' ? undefined : sort.value }),
    setSort: (s: SortKey) => push({ ...keep(), sort: s === 'popular' ? undefined : s, sayfa: undefined }),
    setPage: (p: number) => { void push({ ...keep(), sayfa: p > 1 ? String(p) : undefined }); if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' }) },
    clearFilters: () => push({ ...extra() })
  }
}
