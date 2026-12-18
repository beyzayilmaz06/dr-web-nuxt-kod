// CATALOG STORE: Ürünlerle ilgili bütün veri çekme (data fetching) işlemleri.
// Sayfalar (pages) veriyi SADECE bu store üzerinden ister; store kendi API'mize (server/api) fetch atar.
// Gelen cevaplar state içinde saklanır (önbellek): aynı sayfaya dönünce istek tekrar atılmaz.
//
//   fetchHome()            -> GET /api/home
//   fetchListing(params)   -> GET /api/listing?category=&sub=&q=&kat=
//   fetchProduct(id)       -> GET /api/products/:id
//   fetchDeals()           -> GET /api/products?discounted=1&limit=20
//   fetchInfoPage(slug)    -> GET /api/pages/:slug
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCatalogStore = defineStore('catalog', () => {
  const home = ref(null)
  const listings = ref({}) // anahtar: "kitap/roman" veya "arama:q|kat"
  const products = ref({}) // anahtar: ürün id
  const infoPages = ref({}) // anahtar: sayfa slug
  const deals = ref([])

  async function fetchHome () {
    if (!home.value) home.value = await $fetch('/api/home')
    return home.value
  }

  const listingKey = ({ category = '', sub = '', q = '', kat = '' }) => (q ? `arama:${q}|${kat}` : `${category}/${sub}`)
  async function fetchListing (params) {
    const key = listingKey(params)
    if (!listings.value[key]) {
      const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v))
      listings.value[key] = await $fetch('/api/listing', { query })
    }
    return listings.value[key]
  }
  const getListing = (params) => listings.value[listingKey(params)] || null

  async function fetchProduct (id) {
    if (!products.value[id]) products.value[id] = await $fetch(`/api/products/${id}`)
    return products.value[id]
  }

  async function fetchDeals () {
    if (!deals.value.length) deals.value = await $fetch('/api/products', { query: { discounted: 1, limit: 20 } })
    return deals.value
  }

  async function fetchInfoPage (slug) {
    if (!infoPages.value[slug]) infoPages.value[slug] = await $fetch(`/api/pages/${slug}`)
    return infoPages.value[slug]
  }

  return { home, listings, products, infoPages, deals, fetchHome, fetchListing, getListing, fetchProduct, fetchDeals, fetchInfoPage }
})
