// Composable: Header arama kutusunun olayları. Bütün layout'lar aynı davranışı kullanır:
// yazdıkça öneri ister (site store), Enter'da /arama sayfasına, öneri seçilince ürün sayfasına gider.
import { computed } from 'vue'
import { useSiteStore } from '~/stores/site'

export function useSiteSearch () {
  const site = useSiteStore()
  const route = useRoute()
  const router = useRouter()

  /** Arama sayfasındayken kutuda aranan kelime kalsın */
  const query = computed(() => (route.path === '/arama' ? String(route.query.q ?? '') : ''))
  const suggestions = computed(() => site.suggestions)

  const onSearch = (q: string) => router.push({ path: '/arama', query: { q } })
  const onSuggest = (q: string) => { site.fetchSuggestions(q).catch(() => { /* öneri gelmezse sessizce geç */ }) }
  const onPick = (id: number) => router.push(`/urun/${id}`)

  return { query, suggestions, onSearch, onSuggest, onPick }
}
