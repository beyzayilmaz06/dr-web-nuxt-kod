<script setup lang="ts">
// SAYFA: Bilgi sayfaları (/sayfa/:slug): Hakkımızda, İletişim, Gizlilik Politikası, İade ve Değişim,
// Kullanım Koşulları, Markalar, Yayınevleri, Yazarlar, Mağazalar, Mağaza Etkinlikleri ...
// Render: SSG — nuxt.config.ts routeRules '/sayfa/**': { prerender: true }. Build sırasında bir kez HTML'e
// çevrilir, her istekte yeniden üretilmez (içerik nadiren değişir).
// Dinamik rota: pages/sayfa/[slug].vue. Veri: GET /api/pages/:slug (metinler server-api/data/pages.json'da;
// A-Z listeler sunucuda katalogdan çıkarılır).
import { ref, computed, watch } from 'vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import ContactForm from '~/components/organisms/ContactForm.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSeo } from '~/composables/useSeo'
import { colorFor } from '~/utils/color'
import { toPageError } from '~/utils/errors'
import type { StoreInfo } from '#types'

const route = useRoute()
const catalog = useCatalogStore()
const slug = computed(() => String(route.params.slug ?? ''))
const { data: info, error } = await useAsyncData(() => `page:${slug.value}`, () => catalog.fetchInfoPage(slug.value), { watch: [slug] })
if (error.value) throw toPageError(error.value)
const page = computed(() => info.value?.page ?? null)

useSeo({
  title: () => page.value?.title ?? 'Sayfa',
  description: () => page.value?.body[0]?.slice(0, 155) ?? ''
})

// A-Z listeler (isimler ve ürün sayıları sunucudan gelir)
const names = computed(() => (info.value?.names ?? []).map((x) => x.name))
const countMap = computed<Record<string, number>>(() => Object.fromEntries((info.value?.names ?? []).map((x) => [x.name, x.count])))
const count = (n: string) => countMap.value[n] ?? 0
const isAZ = computed(() => names.value.length > 0)
const ALPHABET = 'A B C Ç D E F G H I İ J K L M N O Ö P Q R S Ş T U Ü V W X Y Z'.split(' ')
const first = (n: string) => n.charAt(0).toLocaleUpperCase('tr')
const letter = ref('A')
const filterText = ref('')
const pageNo = ref(1)
const PER_PAGE = 60
watch(slug, () => { letter.value = 'A'; filterText.value = ''; pageNo.value = 1 })
watch([letter, filterText], () => { pageNo.value = 1 })
const hasLetter = (l: string) => names.value.some((n) => first(n) === l)
// Arama yazılıysa tüm harflerde arar, değilse seçili harfle başlayanları gösterir (gerçek sitedeki gibi)
const filtered = computed(() => {
  const q = filterText.value.trim().toLocaleLowerCase('tr')
  return names.value.filter((n) => (q ? n.toLocaleLowerCase('tr').includes(q) : first(n) === letter.value))
})
const pages_ = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const shownNames = computed(() => filtered.value.slice((pageNo.value - 1) * PER_PAGE, pageNo.value * PER_PAGE))
// Üstteki yuvarlak "öne çıkanlar": en çok ürünü olan 14 isim (sunucuda seçilir)
const featured = computed(() => info.value?.featured ?? [])
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join('').toLocaleUpperCase('tr')
const featTrack = ref<HTMLElement | null>(null)
const featScroll = (d: number) => featTrack.value?.scrollBy({ left: d * 152 * 4, behavior: 'smooth' })
const SEARCH_LABELS: Record<string, string> = { authors: 'Yazar ara...', publishers: 'Yayınevi ara...', brands: 'Marka ara...' }
const searchLabel = computed(() => SEARCH_LABELS[page.value?.list ?? ''] ?? 'Ara...')

// Mağazalar: il seçimi + mağaza adı ile süzme
const CITIES = ['İstanbul - Anadolu', 'İstanbul - Avrupa', 'Adana', 'Ankara', 'Antalya', 'Bursa', 'Eskişehir', 'İzmir', 'Kocaeli', 'Konya', 'Samsun', 'Trabzon']
const city = ref('İstanbul - Anadolu')
const storeQuery = ref('')
const stores = computed(() => (page.value?.stores ?? []).filter((st) => st.city === city.value &&
  st.name.toLocaleLowerCase('tr').includes(storeQuery.value.trim().toLocaleLowerCase('tr'))))
const mapUrl = (st: StoreInfo) => `https://www.google.com/maps/search/${encodeURIComponent(st.name)}`
const STORE_MENU = [
  { label: 'Hakkımızda', to: '/sayfa/hakkimizda' },
  { label: 'Mağazalarımız', to: '/sayfa/magazalar' },
  { label: 'İletişim', to: '/sayfa/iletisim' },
  { label: 'Yardım', to: '/yardim' }
]

// Hediye kartı tutarları (tanıtım)
const CARDS = [100, 250, 500, 1000]

const crumbs = computed(() => [{ label: 'Ana sayfa', to: '/' }, { label: page.value?.title ?? 'Sayfa' }])
</script>

<template>
  <div class="info-page">
    <!-- Mağazalar: gerçek sitedeki gibi görselli başlık + sol menü + il seçimi + mağaza kartları -->
    <div v-if="page && page.list === 'stores'" class="stores">
      <div class="stores__hero stores__hero--fb">
        <h1>MAĞAZALARIMIZ</h1>
        <p>D&amp;R Senin Dünyan</p>
      </div>
      <div class="container stores__body">
        <ul class="stores__menu">
          <li v-for="m in STORE_MENU" :key="m.to">
            <RouterLink :to="m.to" :class="{ 'is-on': m.to === route.path }">{{ m.label }} <span>→</span></RouterLink>
          </li>
        </ul>
        <div class="stores__main">
          <div class="stores__filters">
            <select v-model="city" class="stores__select" aria-label="İl seçin">
              <option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option>
            </select>
            <div class="stores__search">
              <input v-model="storeQuery" placeholder="Mağaza Adı" aria-label="Mağaza adı" />
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#a7a7a7" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </div>
          </div>
          <div class="stores__grid">
            <div v-for="st in stores" :key="st.name" class="store">
              <h3 class="store__name">{{ st.name }}</h3>
              <div class="store__row">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4a4a4a" stroke-width="1.8"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="10" r="2.5" /></svg>
                <p><template v-if="st.note">{{ st.note }}<br /><br /></template><template v-for="(l, i) in st.address" :key="i">{{ l }}<br /></template></p>
              </div>
              <div class="store__row">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4a4a4a" stroke-width="1.8"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /></svg>
                <p>Müşteri Hizmetleri: <a href="tel:08502663737"><b>0850 266 37 37</b></a></p>
              </div>
              <div class="store__row">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4a4a4a" stroke-width="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
                <p>Telefon Numarası: <a :href="`tel:${st.phone.replace(/[^+\d]/g, '')}`"><b>{{ st.phone }}</b></a></p>
              </div>
              <div class="store__foot">
                <span class="store__type"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#084793" stroke-width="1.8"><path d="M3 9 5 4h14l2 5M4 9v11h16V9M9 20v-6h6v6" /></svg> D&amp;R Mağaza</span>
                <a :href="mapUrl(st)" target="_blank" rel="noopener" class="store__map">Haritada Gör <span>→</span></a>
              </div>
            </div>
          </div>
          <p v-if="!stores.length" class="stores__empty">Bu ilde gösterilecek mağaza bulunamadı. (Bu örnek projede yalnızca İstanbul - Anadolu'daki 4 mağaza yer alır.)</p>
        </div>
      </div>
    </div>

    <div v-else class="container info" :class="{ 'info--az': isAZ, 'info--events': page && page.list === 'events' }">
      <template v-if="page">
        <Breadcrumb :items="crumbs" />
        <h1 class="info__title">{{ page.title }}</h1>
        <p v-for="(t, i) in page.body" v-show="!isAZ" :key="i" class="info__text">{{ t }}</p>

        <!-- Yazarlar / Yayınevleri / Markalar (gerçek /yazarlar sayfası düzeni) -->
        <template v-if="isAZ">
          <div class="az__feat">
            <button class="az__nav az__nav--l" aria-label="Geri" @click="featScroll(-1)">‹</button>
            <div ref="featTrack" class="az__feat-track">
              <RouterLink v-for="n in featured" :key="n" :to="{ path: '/arama', query: { q: n } }" class="az__person" :title="n">
                <span class="az__avatar"><span :style="{ background: colorFor(n) }">{{ initials(n) }}</span></span>
                <p>{{ n }}</p>
              </RouterLink>
            </div>
            <button class="az__nav az__nav--r" aria-label="İleri" @click="featScroll(1)">›</button>
          </div>
          <div class="az__search">
            <input v-model="filterText" :placeholder="searchLabel" :aria-label="searchLabel" />
            <button aria-label="Ara"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button>
          </div>
          <ul class="az__letters">
            <li v-for="l in ALPHABET" :key="l">
              <button :class="{ 'is-on': letter === l && !filterText, 'is-empty': !hasLetter(l) }" @click="letter = l; filterText = ''">{{ l }}</button>
            </li>
          </ul>
          <ul class="az__names">
            <li v-for="n in shownNames" :key="n">
              <RouterLink :to="{ path: '/arama', query: { q: n } }">{{ n }}</RouterLink>
              <small> ({{ count(n) }})</small>
            </li>
          </ul>
          <p v-if="!shownNames.length" class="info__text az__empty">Bu harfle başlayan sonuç bulunamadı.</p>
          <nav v-if="pages_ > 1" class="az__pager">
            <button v-for="i in pages_" :key="i" :class="{ 'is-on': pageNo === i }" @click="pageNo = i">{{ i }}</button>
            <button v-if="pageNo < pages_" @click="pageNo++">İleri</button>
          </nav>
        </template>

        <!-- Mağaza Etkinlikleri: 4 örnek etkinlik -->
        <div v-if="page.list === 'events'" class="events">
          <article v-for="(e, i) in page.events" :key="i" class="event">
            <div class="event__date"><b>{{ e.date.split(' ')[0] }}</b><span>{{ e.date.split(' ')[1] }}</span></div>
            <div class="event__body">
              <span class="event__type">{{ e.type }}</span>
              <h3>{{ e.name }}</h3>
              <p>{{ e.store }} · {{ e.date }} · {{ e.time }}</p>
              <div class="event__links">
                <RouterLink :to="{ path: '/arama', query: { q: e.name } }">Kitaplarını Gör</RouterLink>
                <RouterLink to="/sayfa/magazalar">Mağaza Bilgisi</RouterLink>
              </div>
            </div>
          </article>
        </div>

        <!-- Hediye kartı -->
        <div v-if="page.list === 'giftcards'" class="info__cards">
          <div v-for="c in CARDS" :key="c" class="gcard"><span>D&amp;R</span><strong>{{ c }} TL</strong><small>Hediye Kartı</small></div>
        </div>

        <ContactForm v-if="slug === 'iletisim'" />

        <RouterLink v-if="!isAZ" to="/" class="info__back">‹ Alışverişe devam et</RouterLink>
      </template>
    </div>
  </div>
</template>

<style scoped>
.info { padding-bottom: 60px; min-height: 50vh; }
.info__title { margin: 0 0 16px; font-size: 24px; font-weight: 600; line-height: 36px; color: var(--color-text); }
.info__text { max-width: 860px; margin: 0 0 10px; font-size: 14px; line-height: 22px; color: #4b5563; }
.info__cards { display: flex; flex-wrap: wrap; gap: 16px; margin: 20px 0; }
.gcard { display: flex; flex-direction: column; justify-content: space-between; width: 240px; height: 150px; padding: 18px; border-radius: 12px; background: linear-gradient(135deg, #084793, #0b5cc0); color: #fff; }
.gcard strong { font-size: 28px; }
.info__back { display: inline-block; margin-top: 30px; font-size: 14px; font-weight: 600; color: var(--color-primary); }
.info__404 { padding: 60px 0; text-align: center; }

/* ---- A-Z sayfaları (ölçüler dr.com.tr/yazarlar) ---- */
.info--az .info__title { margin: 0 0 34px; font-size: 35px; font-weight: 700; line-height: 52.5px; color: #212529; }
.az__feat { position: relative; }
.az__feat-track { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.az__feat-track::-webkit-scrollbar { display: none; }
.az__person { flex: 0 0 138px; scroll-snap-align: start; text-align: center; color: #212529; }
.az__avatar { display: block; width: 138px; height: 138px; margin-bottom: 7.5px; padding: 5px; border: 1px solid rgba(176, 176, 176, .5); border-radius: 50%; }
.az__avatar span { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; border-radius: 50%; color: #fff; font-size: 36px; font-weight: 700; }
.az__person p { margin: 0 0 16px; font-size: 14px; font-weight: 500; line-height: 21px; }
.az__person:hover p { color: var(--color-primary); }
.az__nav { position: absolute; top: 44px; z-index: 2; width: 44px; height: 44px; border: none; border-radius: 50%; background: #fff; box-shadow: 0 0 16px rgba(0,0,0,.1); font-size: 26px; line-height: 1; color: #4a4a4a; }
.az__nav--l { left: -22px; } .az__nav--r { right: -22px; }
.az__search { position: relative; width: 457px; margin: 32px auto 40px; }
.az__search input { width: 100%; height: 41px; padding: 10px 44px 10px 9px; border: 1px solid #e0e0e0; border-radius: 6px; background: #f7f8f9; font: inherit; font-size: 13px; outline: none; }
.az__search button { position: absolute; top: 5px; right: 6px; width: 32px; height: 32px; border: none; border-radius: 50%; background: var(--color-primary); display: flex; align-items: center; justify-content: center; }
.az__letters { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 32px; padding: 0; list-style: none; }
.az__letters button { width: 35px; height: 35px; padding: 0; border: 1px solid #c1d1e4; border-radius: 50%; background: transparent; font: inherit; font-size: 16px; font-weight: 500; line-height: 33px; color: #4a4a4a; cursor: pointer; }
.az__letters button:hover { border-color: var(--color-primary); color: var(--color-primary); }
.az__letters button.is-on { background: var(--color-primary); color: #fff; }
.az__letters button.is-empty { opacity: .45; }
.az__names { display: flex; flex-wrap: wrap; margin: 0; padding: 0 0 0 8px; list-style: none; }
.az__names li { flex: 0 0 20%; padding: 10px 0; font-size: 14px; line-height: 21px; }
.az__names a { font-weight: 500; color: #212529; }
.az__names a:hover { color: var(--color-primary); text-decoration: underline; }
.az__names small { color: #9aa5b1; }
.az__empty { padding: 10px 8px; }
.az__pager { display: flex; justify-content: center; gap: 6px; padding-top: 25px; }
.az__pager button { min-width: 32px; height: 32px; padding: 0 10px; border: 1px solid #e0e0e0; border-radius: 6px; background: #fff; font: inherit; font-size: 14px; color: #212529; }
.az__pager button.is-on { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }

/* ---- Mağaza Etkinlikleri (ölçüler dr.com.tr/magaza-etkinlikleri) ---- */
.info--events .info__title { margin: 0 0 10px; font-size: 50px; font-weight: 700; line-height: 75px; color: #ccc; text-transform: uppercase; }
.info--events .info__text { max-width: none; margin-bottom: 16px; color: #212529; line-height: 21px; }
.events { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 10px 0 20px; }
.event { display: flex; gap: 20px; padding: 20px 25px; border: 1px solid #e0e0e0; }
.event__date { flex: 0 0 74px; height: 74px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; background: var(--color-primary); color: #fff; line-height: 1.1; }
.event__date b { font-size: 28px; }
.event__date span { font-size: 13px; }
.event__type { display: inline-block; padding: 2px 8px; border-radius: 4px; background: #e20714; color: #fff; font-size: 11px; font-weight: 700; }
.event__body h3 { margin: 8px 0 4px; font-size: 18px; font-weight: 700; color: #212529; }
.event__body p { margin: 0 0 12px; font-size: 14px; color: #4a4a4a; }
.event__links { display: flex; gap: 16px; font-size: 14px; font-weight: 600; }
.event__links a { color: var(--color-primary); }
.event__links a:hover { text-decoration: underline; }

/* ---- Mağazalar (ölçüler dr.com.tr/magazalar) ---- */
.stores__hero { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 156px; background-size: cover; background-position: center; color: #fff; }
.stores__hero--fb { background: linear-gradient(rgba(8,71,147,.85), rgba(8,71,147,.85)), repeating-linear-gradient(90deg, #2b3e5c 0 60px, #3a5378 60px 110px); }
.stores__hero h1 { margin: 0; font-size: 48px; font-weight: 700; line-height: 72px; }
.stores__hero p { margin: 8px 0 0; font-size: 14px; font-weight: 600; }
.stores__body { display: flex; gap: 8px; padding-top: 20px; padding-bottom: 60px; }
.stores__menu { flex: 0 0 187px; margin: 0; padding: 0; list-style: none; }
.stores__menu a { display: flex; justify-content: space-between; height: 42px; padding: 10px; border-bottom: 1px solid #f1f1f1; font-size: 14px; line-height: 21px; color: #212529; }
.stores__menu a span { visibility: hidden; }
.stores__menu a.is-on { font-weight: 600; }
.stores__menu a.is-on span, .stores__menu a:hover span { visibility: visible; }
.stores__main { flex: 1; min-width: 0; padding-left: 8px; }
.stores__filters { display: flex; justify-content: flex-end; gap: 16px; margin-bottom: 20px; }
.stores__select, .stores__search { width: 322px; height: 50px; }
.stores__select { padding: 0 14px; border: 1px solid #e0e0e0; border-radius: 4px; background: #fff; font: inherit; font-size: 14px; color: #4a4a4a; }
.stores__search { position: relative; }
.stores__search input { width: 100%; height: 100%; padding: 0 40px 0 14px; border: 1px solid #e0e0e0; border-radius: 4px; font: inherit; font-size: 14px; outline: none; }
.stores__search svg { position: absolute; right: 14px; top: 16px; }
.stores__grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px 16px; }
.store { display: flex; flex-direction: column; padding: 20px 25px; border: 1px solid #e0e0e0; font-size: 14px; line-height: 21px; color: #212529; }
.store__name { margin: 0 0 14px; font-size: 20px; font-weight: 700; line-height: 32px; }
.store__row { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 16px; }
.store__row svg { flex-shrink: 0; margin-top: 2px; }
.store__row p { margin: 0; font-size: 13px; }
.store__row a:hover { color: var(--color-primary); }
.store__foot { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 6px; }
.store__type { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; }
.store__map { display: inline-flex; align-items: center; gap: 10px; padding: 13px; border: 1px solid #d9d9d9; font-size: 14px; color: #212529; }
.store__map:hover { border-color: var(--color-primary); color: var(--color-primary); }
.stores__empty { padding: 30px 0; font-size: 14px; color: #4a4a4a; }
@media (max-width: 900px) {
  .az__names li { flex-basis: 50%; }
  .az__search { width: 100%; }
  .events, .stores__grid { grid-template-columns: 1fr; }
  .stores__body { flex-direction: column; }
  .stores__filters { flex-direction: column; }
  .stores__select, .stores__search { width: 100%; }
}
</style>
