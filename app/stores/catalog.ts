// CATALOG STORE: Ürün/kategori/marka/kampanya verisi. Sayfalar veriyi bu store üzerinden ister
// (useAsyncData içinde); store Express API'ye istek atar ve cevabı önbellekte tutar.
//
//   fetchHome()                 GET /api/home
//   fetchListingMeta(params)    GET /api/listing?category=&sub=   (vitrin mi liste mi?)
//   fetchProducts(path, query)  GET /api/products | /api/search | /api/brands/:slug/products ... (filtre + sıralama + sayfa)
//   fetchProduct(id)            GET /api/products/:id (+ /similar, /reviews)
//   fetchBrands / fetchBrand    GET /api/brands, /api/brands/:slug
//   fetchCampaigns / fetchCampaign
//   fetchInfoPage / fetchFaq / fetchShippingOptions / fetchDeals
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  Brand, Campaign, FaqGroup, HomeData, InfoPage, ListingFacets, ListingResponse, PageMeta, Product, ProductDetail,
  ProductQuery, Review, ReviewSummary, ShippingOption
} from '#types'

export interface ProductPage {
  items: Product[]
  meta: PageMeta & { facets: ListingFacets }
  searchCats?: { slug: string; title: string; count: number }[]
}

export const useCatalogStore = defineStore('catalog', () => {
  // API yardımcısı store oluşurken bir kez alınır: "await"ten sonra çağrılan useApi() Nuxt bağlamını kaybedebilir
  const api = useApi()
  const home = ref<HomeData | null>(null)
  const listingMeta = ref<Record<string, ListingResponse>>({})
  const productPages = ref<Record<string, ProductPage>>({})
  const products = ref<Record<number, ProductDetail>>({})
  const similar = ref<Record<number, Product[]>>({})
  const reviews = ref<Record<number, { items: Review[]; summary: ReviewSummary }>>({})
  const brands = ref<Brand[]>([])
  const brandBySlug = ref<Record<string, Brand>>({})
  const campaigns = ref<Campaign[]>([])
  const infoPages = ref<Record<string, InfoPage>>({})
  const faq = ref<FaqGroup[]>([])
  const shippingOptions = ref<ShippingOption[]>([])
  const deals = ref<Product[]>([])

  async function fetchHome (): Promise<HomeData> {
    if (!home.value) home.value = (await api.get<HomeData>('/home')).data
    return home.value
  }

  async function fetchListingMeta (params: { category: string; sub?: string }): Promise<ListingResponse> {
    const key = `${params.category}/${params.sub ?? ''}`
    const cached = listingMeta.value[key]
    if (cached) return cached
    const { data } = await api.get<ListingResponse>('/listing', params)
    listingMeta.value[key] = data
    return data
  }

  /** Filtreli, sıralı, sayfalı ürün listesi. path: '/products', '/search', '/brands/samsung/products' ... */
  async function fetchProducts (path: string, query: ProductQuery): Promise<ProductPage> {
    const key = path + JSON.stringify(query)
    const cached = productPages.value[key]
    if (cached) return cached
    const res = await api.get<Product[], PageMeta & { facets: ListingFacets }>(path, { ...query })
    const page: ProductPage = {
      items: res.data,
      meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, totalPages: 1, facets: emptyFacets() },
      searchCats: (res as { searchCats?: ProductPage['searchCats'] }).searchCats
    }
    productPages.value[key] = page
    return page
  }

  async function fetchProduct (id: number): Promise<ProductDetail> {
    const cached = products.value[id]
    if (cached) return cached
    const { data } = await api.get<ProductDetail>(`/products/${id}`)
    products.value[id] = data
    return data
  }

  async function fetchSimilar (id: number): Promise<Product[]> {
    const cached = similar.value[id]
    if (cached) return cached
    const { data } = await api.get<Product[]>(`/products/${id}/similar`)
    similar.value[id] = data
    return data
  }

  async function fetchReviews (id: number): Promise<{ items: Review[]; summary: ReviewSummary }> {
    const cached = reviews.value[id]
    if (cached) return cached
    const res = await api.get<Review[], ReviewSummary>(`/products/${id}/reviews`)
    const result = { items: res.data, summary: res.meta ?? { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] } }
    reviews.value[id] = result
    return result
  }

  async function fetchBrands (): Promise<Brand[]> {
    if (!brands.value.length) brands.value = (await api.get<Brand[]>('/brands')).data
    return brands.value
  }

  async function fetchBrand (slug: string): Promise<Brand> {
    const cached = brandBySlug.value[slug]
    if (cached) return cached
    const { data } = await api.get<Brand>(`/brands/${slug}`)
    brandBySlug.value[slug] = data
    return data
  }

  async function fetchCampaigns (): Promise<Campaign[]> {
    if (!campaigns.value.length) campaigns.value = (await api.get<Campaign[]>('/campaigns')).data
    return campaigns.value
  }

  async function fetchCampaign (slug: string): Promise<Campaign> {
    const list = await fetchCampaigns()
    const found = list.find((c) => c.slug === slug)
    if (found) return found
    return (await api.get<Campaign>(`/campaigns/${slug}`)).data
  }

  async function fetchInfoPage (slug: string): Promise<InfoPage> {
    const cached = infoPages.value[slug]
    if (cached) return cached
    const { data } = await api.get<InfoPage>(`/pages/${slug}`)
    infoPages.value[slug] = data
    return data
  }

  async function fetchFaq (): Promise<FaqGroup[]> {
    if (!faq.value.length) faq.value = (await api.get<FaqGroup[]>('/faq')).data
    return faq.value
  }

  async function fetchShippingOptions (): Promise<ShippingOption[]> {
    if (!shippingOptions.value.length) shippingOptions.value = (await api.get<ShippingOption[]>('/shipping-options')).data
    return shippingOptions.value
  }

  /** Sepet sayfasındaki "Süper Fırsatlar" şeridi: indirimli 20 ürün */
  async function fetchDeals (): Promise<Product[]> {
    if (!deals.value.length) deals.value = (await fetchProducts('/products', { discounted: true, limit: 20 })).items
    return deals.value
  }

  return {
    home, listingMeta, productPages, products, similar, reviews, brands, brandBySlug, campaigns, infoPages, faq, shippingOptions, deals,
    fetchHome, fetchListingMeta, fetchProducts, fetchProduct, fetchSimilar, fetchReviews, fetchBrands, fetchBrand,
    fetchCampaigns, fetchCampaign, fetchInfoPage, fetchFaq, fetchShippingOptions, fetchDeals
  }
})

export const emptyFacets = (): ListingFacets => ({
  isBook: false, publishers: [], authors: [], formats: [], langs: [], years: [], colors: [], added: [], ratings: [], prices: []
})
