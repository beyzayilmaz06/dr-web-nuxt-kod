// Nuxt ayar dosyası: projenin "beyni". Burada:
//  - Pinia modülü (state management) açılır,
//  - SSR (sunucuda sayfa oluşturma) açık tutulur,
//  - hangi sayfaların önceden üretileceği (prerender / SSG) söylenir,
//  - global CSS ve <head> bilgileri verilir.
import pages from './server/data/pages.json'

// Bütün bilgi sayfalarının adresleri (/sayfa/yazarlar, /sayfa/magazalar ...) önceden üretilecek
const infoRoutes = Object.keys(pages).filter((k) => !k.startsWith('_')).map((k) => `/sayfa/${k}`)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  // SSR: Sayfalar önce sunucuda HTML'e çevrilir, tarayıcıya hazır HTML gelir,
  // sonra Vue tarayıcıda "hydrate" olur (etkileşim başlar). Varsayılan zaten true.
  ssr: true,

  // Pinia: sepet, favoriler, kullanıcı, katalog, site ve counter store'ları (app/stores)
  modules: ['@pinia/nuxt'],

  // Bileşenleri her dosyada açıkça import ediyoruz (atom/molekül/organizma hangisi kullanılıyor görünsün diye),
  // bu yüzden Nuxt'ın otomatik bileşen kaydını kapattık.
  components: { dirs: [] },

  css: ['@/assets/styles/variables.css', '@/assets/styles/base.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'D&R - Kültür, Sanat ve Eğlence Dünyası',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      link: [
        // Gerçek sitedeki SF Pro Display fontu Apple'a ait; en yakın ücretsiz karşılığı Inter
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap' }
      ]
    }
  },

  // Rendering kuralları (hybrid rendering):
  //  - Bilgi sayfaları (/sayfa/...) build sırasında bir kez üretilir (prerender = SSG)
  //  - Sepet, favoriler, hesap sayfaları kişiye özel olduğu için sadece tarayıcıda çizilir (ssr: false)
  //  - Diğer bütün sayfalar her istekte sunucuda üretilir (SSR)
  routeRules: {
    '/sayfa/**': { prerender: true },
    '/sepetim': { ssr: false },
    '/favori-listem': { ssr: false },
    '/hesabim': { ssr: false }
  },

  nitro: {
    // Hybrid rendering: "npm run build" sırasında SADECE bilgi sayfaları önceden üretilir (prerender),
    // diğer sayfalar her istekte sunucuda üretilir (SSR).
    // "npm run generate" ise ana sayfadan başlayıp bütün linkleri takip ederek sitenin TAMAMINI
    // statik HTML'e çevirir (Static Site Generation, crawlLinks generate'te otomatik açıktır).
    prerender: {
      routes: infoRoutes,
      failOnError: false
    }
  },

  // Geliştirme sunucusu sadece bu bilgisayardan erişilebilsin (dış ağa kapalı)
  devServer: { host: '127.0.0.1', port: 3000 },

  devtools: { enabled: false },
  telemetry: false
})
