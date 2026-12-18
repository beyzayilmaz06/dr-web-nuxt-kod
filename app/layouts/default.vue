<script setup>
// LAYOUT (ortak kabuk): header, menü ve footer her sayfada aynı kalır,
// ortadaki <slot /> adres değiştikçe değişen sayfadır (ana sayfa, kategori sayfası...).
//
// Veri akışı: layout veriyi STORE'lardan alır, bileşenlere PROPS ile verir;
// bileşenlerden gelen olayları (emit: search, suggest, close...) dinleyip store'ları günceller.
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import LightHeader from '@/components/organisms/LightHeader.vue'
import AppHeader from '@/components/organisms/AppHeader.vue'
import CategoryMenu from '@/components/organisms/CategoryMenu.vue'
import AppFooter from '@/components/organisms/AppFooter.vue'
import CartToast from '@/components/organisms/CartToast.vue'
import SiteOverlays from '@/components/organisms/SiteOverlays.vue'
import { useRoute, useRouter, useAsyncData } from '#imports' // Nuxt'ın hazır fonksiyonları
import { useSiteStore } from '@/stores/site'
import { useCartStore } from '@/stores/cart'
import { useFavoritesStore } from '@/stores/favorites'
import { useUserStore } from '@/stores/user'
import { useCounterStore } from '@/stores/counter'

const site = useSiteStore()
const cart = useCartStore()
const fav = useFavoritesStore()
const user = useUserStore()
const counter = useCounterStore()
const route = useRoute()
const router = useRouter()

// Ortak veriyi (menü, header linkleri, footer) API'den çek. SSR'da sunucuda çekilir ve HTML'e gömülür.
const { data: siteData } = await useAsyncData('site', () => site.load())
// Önceden üretilen (prerender) sayfalarda Nuxt bu ortak veriyi sayfalar arasında paylaşır ve
// fonksiyonu tekrar çalıştırmaz; o durumda gelen veriyi store'a biz koyarız.
if (!site.data && siteData.value) site.data = siteData.value

// Tarayıcıya özel veriler (localStorage) sadece tarayıcıda okunur
onMounted(() => { cart.restore(); fav.restore(); user.restore() })

// Counter store: her sayfa değişiminde gezilen sayfa sayısını 1 artır
onMounted(() => counter.increment())
watch(() => route.path, () => counter.increment())

// Sepet sayfasında gerçek sitedeki gibi sade header (menü, kampanya şeridi ve uygulama bandı yok)
const light = computed(() => !!route.meta.light)
const searchQuery = computed(() => (route.path === '/arama' ? String(route.query.q || '') : ''))
const onSearch = (q) => router.push({ path: '/arama', query: { q } })
const onSuggest = (q) => site.fetchSuggestions(q)

// Sepete eklenen ürün bildirimi (3 saniye)
const toastProduct = ref(null)
let toastTimer
watch(() => cart.lastAdded, (v) => {
  if (!v) return
  toastProduct.value = v.product
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastProduct.value = null }, 3000)
})

// Yapışkan üst kısım (dr.com.tr gibi): sayfa header'ın altına inince üst kısım ekrana sabitlenir,
// sadece logo + arama + Favori/Sepet satırı (68px) görünür. Yukarı doğru kaydırınca kategori menüsü de
// altında belirir. Header'ın kapladığı yer boş bir kutuyla korunur, sayfa zıplamaz.
const top = ref(null)
const fixed = ref(false)
const showMenu = ref(false)
const spacer = ref(0)
let lastY = 0
const onScroll = () => {
  if (light.value) return
  const y = window.scrollY
  if (!fixed.value) spacer.value = top.value?.offsetHeight || 0
  const nowFixed = y > spacer.value
  if (nowFixed !== fixed.value) { fixed.value = nowFixed; showMenu.value = false }
  if (fixed.value && Math.abs(y - lastY) > 4) showMenu.value = y < lastY
  lastY = y
}
onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); onScroll() })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="layout">
    <LightHeader v-if="light" :user-name="user.firstName" :suggestions="site.suggestions" :query="searchQuery" @search="onSearch" @suggest="onSuggest" />
    <template v-else>
      <div v-if="fixed" class="layout__spacer" :style="{ height: spacer + 'px' }"></div>
      <div ref="top" class="layout__top" :class="{ 'is-fixed': fixed, 'show-menu': showMenu }">
        <AppHeader
          :compact="fixed" :cart-count="cart.count" :user-name="user.firstName"
          :announcement="site.data?.announcement" :announcement-bars="site.data?.announcementBars"
          :top-links="site.data?.topLinks" :suggestions="site.suggestions" :query="searchQuery"
          @search="onSearch" @suggest="onSuggest"
        />
        <CategoryMenu :categories="site.categories" />
      </div>
    </template>
    <main class="layout__main">
      <slot />
    </main>
    <CartToast :product="toastProduct" @close="toastProduct = null" />
    <SiteOverlays />
    <AppFooter :hide-apps="light" :columns="site.footer.columns" :contact="site.footer.contact" :social="site.footer.social" :payments="site.footer.payments" />
  </div>
</template>

<style scoped>
.layout { overflow-x: clip; min-height: 100vh; display: flex; flex-direction: column; }
.layout__main { flex: 1; width: 100%; }
.layout__top { position: relative; z-index: 40; background: #fff; }
.layout__top.is-fixed { position: fixed; top: 0; left: 0; right: 0; animation: top-in .2s forwards; }
/* Sabitken menü gizli; yukarı kaydırınca görünür */
.layout__top.is-fixed:not(.show-menu) :deep(.menu) { display: none; }
@keyframes top-in { from { transform: translateY(-100%); } to { transform: none; } }
</style>
