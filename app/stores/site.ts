// SITE STORE: Her sayfada ortak olan veriler (header linkleri, kategori menüsü, footer) ve arama önerileri.
// Veri: Express API -> GET /api/site, GET /api/search/suggest?q=
// SSR'da sunucuda çekilir; Pinia state'i HTML'e gömülür, tarayıcı tekrar istemez.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FooterData, SearchSuggestion, SiteData } from '#types'

export const useSiteStore = defineStore('site', () => {
  // API yardımcısı store oluşurken bir kez alınır: "await"ten sonra çağrılan useApi() Nuxt bağlamını kaybedebilir
  const api = useApi()
  const data = ref<SiteData | null>(null)
  const suggestions = ref<SearchSuggestion[]>([])
  let lastQuery = ''

  const categories = computed(() => data.value?.categories ?? [])
  const footer = computed<FooterData>(() => data.value?.footer ?? { columns: [], contact: [], social: [], payments: [] })

  /** Daha önce çekildiyse tekrar istemez (önbellek) */
  async function load (): Promise<SiteData> {
    if (!data.value) data.value = (await api.get<SiteData>('/site')).data
    return data.value
  }

  /** Arama kutusu önerileri: 2 harften kısa yazıda istek atılmaz */
  async function fetchSuggestions (raw: string): Promise<void> {
    const q = raw.trim()
    lastQuery = q
    if (q.length < 2) { suggestions.value = []; return }
    const { data: list } = await api.get<SearchSuggestion[]>('/search/suggest', { q })
    if (q === lastQuery) suggestions.value = list // geç gelen eski cevap yenisini ezmesin
  }

  return { data, suggestions, categories, footer, load, fetchSuggestions }
})
