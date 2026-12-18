// Nuxt ayar dosyası: projenin "beyni".
//  - TypeScript strict modu
//  - Pinia (state management)
//  - Sayfa bazlı render modu (routeRules): SSR / SSG (prerender) / CSR
//  - runtimeConfig: Express API adresi ve Firebase ayarları .env dosyasından okunur (koda gizli bilgi yazılmaz)
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Bilgi sayfalarının adresleri (/sayfa/hakkimizda, /sayfa/iletisim ...) build sırasında HTML'e çevrilir (SSG)
const pages = JSON.parse(readFileSync(new URL('./server-api/data/pages.json', import.meta.url), 'utf8')) as Record<string, unknown>
const infoRoutes = Object.keys(pages).filter((k) => !k.startsWith('_')).map((k) => `/sayfa/${k}`)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  // SSR varsayılan olarak açık; sayfa bazında routeRules ile değiştirilir
  ssr: true,

  modules: ['@pinia/nuxt'],

  // Bileşenler her dosyada açıkça import edilir (hangi atom/molekül/organizma kullanılıyor görünsün diye)
  components: { dirs: [] },

  // types/ klasörü hem Nuxt hem Express tarafından kullanılır: import type { Product } from '#types'
  alias: { '#types': fileURLToPath(new URL('./types', import.meta.url)) },

  typescript: {
    strict: true,
    typeCheck: false // kontrol "npm run typecheck" ile yapılır (geliştirmeyi yavaşlatmasın diye)
  },

  css: ['~/assets/styles/variables.css', '~/assets/styles/base.css'],

  // .env dosyasındaki NUXT_PUBLIC_... değişkenleri buradaki alanların üstüne yazılır
  runtimeConfig: {
    // Sadece sunucuda (SSR) kullanılan API adresi
    apiBase: 'http://127.0.0.1:3001/api',
    public: {
      // Tarayıcının kullandığı API adresi (Express, CORS ile izin verir)
      apiBase: 'http://127.0.0.1:3001/api',
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: ''
    }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'D&R Klon - Kültür, Sanat ve Eğlence Dünyası',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#084793' }
      ],
      link: [
        // Gerçek sitedeki SF Pro Display fontu Apple'a ait; en yakın ücretsiz karşılığı Inter
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap' }
      ]
    },
    // Sayfa geçiş animasyonu (app/assets/styles/base.css > .page-enter-active)
    pageTransition: { name: 'page', mode: 'out-in' }
  },

  // RENDER STRATEJİSİ (gerekçeler README'de):
  //  SSR  -> SEO ve hızlı ilk açılış gereken, içeriği sık değişen herkese açık sayfalar
  //  SSG  -> içeriği nadiren değişen bilgi sayfaları: build sırasında bir kez HTML'e çevrilir
  //  CSR  -> kişiye özel, giriş gerektiren sayfalar: sadece tarayıcıda çizilir
  routeRules: {
    // SSR
    '/': { ssr: true },
    '/kategori/**': { ssr: true },
    '/urun/**': { ssr: true },
    '/arama': { ssr: true },
    '/marka/**': { ssr: true },
    '/markalar': { ssr: true },
    '/kampanyalar': { ssr: true },
    '/kampanya/**': { ssr: true },
    // SSG (prerender)
    '/sayfa/**': { prerender: true },
    '/yardim': { prerender: true },
    // CSR
    '/sepetim': { ssr: false },
    '/odeme': { ssr: false },
    '/siparis-onay/**': { ssr: false },
    '/hesabim': { ssr: false },
    '/hesabim/**': { ssr: false },
    '/login': { ssr: false },
    '/uyeol': { ssr: false },
    '/sifremi-unuttum': { ssr: false },
    // Eski adres yeni favoriler sayfasına yönlenir
    '/favori-listem': { redirect: '/hesabim/favorilerim' }
  },

  nitro: {
    prerender: {
      routes: [...infoRoutes, '/yardim'],
      // Bilgi sayfalarındaki linkleri takip edip başka sayfaları build'e katma (onlar SSR)
      crawlLinks: false
    }
  },

  // Geliştirme sunucusu sadece bu bilgisayardan erişilebilir (dış ağa kapalı)
  devServer: { host: '127.0.0.1', port: 3000 },

  devtools: { enabled: false },
  telemetry: false
})
