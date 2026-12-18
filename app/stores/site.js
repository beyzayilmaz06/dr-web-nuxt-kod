// SITE STORE: Her sayfada ortak olan veriler (header linkleri, kategori menüsü, footer) ve arama önerileri.
// Veriyi kendi API'mizden çeker: GET /api/site, GET /api/search/suggest?q=
// SSR'da bu çağrılar sunucunun içinde yapılır, sonuç HTML ile birlikte tarayıcıya gönderilir
// (Pinia state'i sayfaya gömülür), tarayıcı aynı veriyi tekrar istemez.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useSiteStore = defineStore('site', () => {
  const data = ref(null) // { announcementBars, topLinks, categories, footer }
  const suggestions = ref([])
  let lastQuery = ''

  const categories = computed(() => data.value?.categories || [])
  const footer = computed(() => data.value?.footer || { columns: [], contact: [], social: [], payments: [] })

  // Daha önce çekildiyse tekrar istemez (önbellek)
  async function load () {
    if (!data.value) data.value = await $fetch('/api/site')
    return data.value
  }

  // Arama kutusu önerileri: 2 harften kısa yazıda istek atılmaz
  async function fetchSuggestions (q) {
    q = String(q || '').trim()
    lastQuery = q
    if (q.length < 2) { suggestions.value = []; return }
    const result = await $fetch('/api/search/suggest', { query: { q } })
    if (q === lastQuery) suggestions.value = result // geç gelen eski cevap yenisini ezmesin
  }

  return { data, suggestions, categories, footer, load, fetchSuggestions }
})
