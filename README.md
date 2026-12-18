# D&R Ana Sayfa Klonu (Nuxt / Vue.js Ders Ödevi)

Bu proje, **dr.com.tr** sitesinin arayüzünü örnek alarak **Nuxt 4 (Vue 3)** ile hazırlanmış bir **ders ödevidir**.
Ticari bir amacı yoktur ve internette yayınlanmayacaktır. Kod sıfırdan yazılmıştır. Gerçek siteden yalnızca
ölçüler (yazı boyutu, renk, boşluk), kategori adları ve örnek ürün bilgileri alınmıştır.

> Üyelik, giriş, sepet ve sipariş işlemleri **demodur**. Üyelik, sepet ve favoriler tarayıcının hafızasında
> (localStorage) tutulur. Siparişler kendi sunucumuzun RAM'ine gider. Gerçek D&R sitesine hiçbir veri
> gönderilmez, ödeme alınmaz.

## Hocanın istekleri ve projedeki yerleri

| İstek | Projede nerede? |
|---|---|
| **Backend (JavaScript)** | `server/` klasörü: Nuxt'ın Nitro sunucusu. API uçları `server/api/*.js`, iş mantığı `server/utils/shop.js` |
| **Veriler yerel API'den, RAM'de** | `server/utils/db.js`: JSON dosyaları (`server/data/*.json`) sunucu açılırken bir kez belleğe yüklenir, API buradan cevap verir |
| **Sunucuda firewall** | `server/middleware/01.firewall.js` + kurallar `server/utils/firewall.js` (ayrıntılar aşağıda) |
| **SSR (sunucuda sayfa oluşturma)** | `nuxt.config.ts` > `ssr: true`. Sayfalar `useAsyncData` ile veriyi sunucuda çeker, tarayıcıya hazır HTML gelir |
| **SSG / prerendering** | `npm run generate` sitenin tamamını statik HTML'e çevirir. `npm run build` sırasında bilgi sayfaları (`/sayfa/**`) önceden üretilir (`routeRules`) |
| **Hybrid rendering** | `nuxt.config.ts` > `routeRules`: bilgi sayfaları prerender, sepet/favoriler/hesap sadece tarayıcıda (`ssr: false`), gerisi SSR |
| **Atom / molekül / organizma yapısı** | `app/components/atoms`, `molecules`, `organisms`, `templates` |
| **Composition API** | Bütün bileşenler ve sayfalar `<script setup>`. Store'lar da Composition API (setup store) yazımıyla |
| **Routing** | Dosya tabanlı: `app/pages/` klasöründeki her dosya bir adres (aşağıda tablo) |
| **Code splitting** | Nuxt her sayfayı ayrı bir JavaScript parçası yapar; sayfa sadece açılınca yüklenir |
| **Data fetching** | Sayfalar veriyi store'lar üzerinden çeker: `app/stores/catalog.js` ve `site.js` → `$fetch('/api/...')` |
| **Pinia state management** | `app/stores/`: `site`, `catalog`, `cart`, `favorites`, `user`, `counter` |
| **Store'lar birbirini import eder** | `cart.js` → `user.js` (sipariş üyenin geçmişine eklenir), `favorites.js` → `cart.js` (favoriden sepete) |
| **Counter store** | `app/stores/counter.js`: Pinia'nın klasik örneği. Layout her sayfa değişiminde artırır, Hesabım sayfası gösterir |
| **Bileşenler veriyi props ile alır, emit ile bildirir** | Bileşenler store'a ya da API'ye dokunmaz. Veriyi sayfa/layout store'dan alır, props ile verir. Örnek: `ProductCard` → `add-to-cart` olayı → sayfa → `cart` store |
| **Unit test** | `tests/` klasörü (Vitest): atomlar, moleküller, store'lar, firewall ve API mantığı (31 test). `npm test` |

## Gereksinimler

- **Node.js 20 veya üstü** (https://nodejs.org adresinden LTS sürümü)
- **İnternet bağlantısı:** Ürün görselleri gerçek sitenin görsel sunucusundan yüklenir. İnternet yoksa
  kitaplar yerine çizilmiş kapaklar görünür, site yine çalışır.

## Kurulum ve çalıştırma

Proje klasöründe bir terminal açıp şunları yazın:

```bash
npm install      # paketleri indirir (node_modules klasörü oluşur)
npm run dev      # geliştirme sunucusu: http://127.0.0.1:3000
```

| Komut | Ne yapar? |
|---|---|
| `npm run dev` | Geliştirme modu (SSR açık, kod değişince sayfa kendini yeniler) → http://127.0.0.1:3000 |
| `npm run build` | Yayına hazır sunucuyu `.output/` klasörüne derler (bilgi sayfaları bu sırada prerender edilir) |
| `npm start` | Derlenmiş sunucuyu başlatır (SSR + API + firewall) → http://127.0.0.1:3000 |
| `npm run generate` | **SSG:** Bütün sayfaları statik HTML olarak `.output/public/` klasörüne üretir (~2000 sayfa) |
| `npm run preview` | Derlenmiş hali önizler |
| `npm test` | Unit testleri çalıştırır |

> Not: Klasör adındaki "&" işareti Windows'ta npm kısayollarını bozduğu için `package.json` içindeki
> komutlar doğrudan `node node_modules/...` şeklinde yazılmıştır.

## Mimari

### Veri akışı (tek yön)

```
server/data/*.json  ──(açılışta RAM'e)──>  server/utils/db.js
        │
server/utils/shop.js (iş mantığı: liste, arama, vitrin, ürün detayı)
        │
server/api/*.js  (GET /api/home, /api/listing, /api/products/:id ...)   ← firewall her isteği önce kontrol eder
        │  $fetch
app/stores/*.js  (Pinia: veri burada tutulur ve önbelleğe alınır)
        │
app/pages/*.vue, app/layouts/default.vue  (veriyi store'dan alır)
        │  props ↓              ↑ emit (olaylar)
app/components/  organisms → molecules → atoms
```

### Atomik tasarım

| Katman | Klasör | Örnekler |
|---|---|---|
| **Atom** | `app/components/atoms` | BaseButton, BaseIcon, BaseLogo, BasePrice, BaseInput, BaseCheckbox, ProductImage |
| **Molekül** | `app/components/molecules` | SearchBar, ProductCard, HeaderAction, NavItem, Breadcrumb, FilterGroup |
| **Organizma** | `app/components/organisms` | AppHeader, CategoryMenu, BannerSlider, ProductCarousel, BestSellerShelf, CategoryLanding, AppFooter |
| **Şablon** | `app/components/templates` | HomeTemplate |
| **Sayfa** | `app/pages` | index, kategori, urun, sepetim, login... |

### API uçları (`server/api`)

| Uç | Açıklama |
|---|---|
| `GET /api/site` | Header linkleri, kategori menüsü, footer |
| `GET /api/home` | Ana sayfanın bütün bölümleri |
| `GET /api/listing?category=&sub=` | Kategori / alt kategori sayfası (ürünler sunucuda seçilir) |
| `GET /api/listing?q=&kat=` | Arama sonuçları |
| `GET /api/products/:id` | Ürün detayı + benzer ürünler |
| `GET /api/products?discounted=1&limit=20` | İndirimli ürünler (sepetteki Süper Fırsatlar) |
| `GET /api/search/suggest?q=` | Arama kutusu önerileri |
| `GET /api/pages/:slug` | Bilgi sayfaları (yazarlar, mağazalar, sözleşmeler...) |
| `POST /api/orders` | Demo sipariş (fiyat sunucuda hesaplanır, sipariş RAM'de tutulur) |
| `GET /api/health` | Sunucu durumu (RAM'deki ürün sayısı, çalışma süresi) |

### Firewall (`server/middleware/01.firewall.js`)

Her istek sayfaya veya API'ye ulaşmadan önce bu kurallardan geçer:

1. **Sadece bu bilgisayar:** Sunucu yalnızca `127.0.0.1` adresinde dinler, ayrıca IP izin listesi var.
   Başka bir IP gelirse cevap `403` olur.
2. **İzinli metotlar:** GET, HEAD, POST. DELETE ve PUT gibi metotlara `405` döner.
3. **Şüpheli adres engeli:** `../` ile klasör dışına çıkma, `.env` gibi gizli dosyalar, `wp-admin`,
   adreste `<script>` ve SQL injection denemeleri `400` ile engellenir.
4. **İstek sınırı (rate limit):** Bir IP 1 dakikada en fazla 300 API isteği atabilir, fazlasına `429` döner.
5. **Gövde sınırı:** POST gövdesi en fazla 20 KB olabilir (`413`).
6. **Güvenlik başlıkları:** `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.

Engellenen istekler terminale `[firewall] ENGELLENDİ ...` diye yazılır. Denemek için (sunucu açıkken):

```bash
curl -i http://127.0.0.1:3000/.env            # 400 Şüpheli istek
curl -i -X DELETE http://127.0.0.1:3000/api/site   # 405
```

## Klasör yapısı

```
D&R WEB/
├── nuxt.config.ts          # SSR, prerender, routeRules, Pinia modülü
├── package.json
├── start.mjs               # npm start: sunucuyu sadece 127.0.0.1'de başlatır
├── vitest.config.js        # test ayarları
├── public/images/          # logo, banner, footer görselleri
├── shared/shipping.js      # kargo kuralı (sunucu ve tarayıcı ortak kullanır)
├── server/                 # BACKEND (Nitro)
│   ├── data/               # JSON veriler (katalog, kategoriler, sayfalar...)
│   ├── utils/db.js         # verileri RAM'e yükler
│   ├── utils/shop.js       # iş mantığı
│   ├── utils/links.js      # header/footer link adreslerini çözer
│   ├── utils/firewall.js   # firewall kuralları
│   ├── middleware/01.firewall.js
│   └── api/                # API uçları
├── app/                    # FRONTEND
│   ├── app.vue             # kök: NuxtLayout + NuxtPage
│   ├── layouts/default.vue # header, menü, footer (ortak kabuk)
│   ├── pages/              # dosya tabanlı routing
│   ├── components/         # atoms, molecules, organisms, templates
│   ├── stores/             # Pinia store'ları
│   ├── plugins/            # image-fallback.client.js (SSR'da yüklenemeyen görseller için)
│   ├── utils/format.js     # fiyat biçimi
│   ├── router.options.js   # kaydırma davranışı
│   └── assets/styles/      # renkler, genel CSS
└── tests/                  # unit testler
```

## Sayfalar (dosya tabanlı routing)

| Dosya | Adres | Oluşturma şekli |
|---|---|---|
| `pages/index.vue` | `/` | SSR |
| `pages/kategori/[category]/[[sub]].vue` | `/kategori/kitap`, `/kategori/kitap/roman` | SSR |
| `pages/arama.vue` | `/arama?q=...` | SSR |
| `pages/urun/[id].vue` | `/urun/20001` | SSR |
| `pages/sayfa/[slug].vue` | `/sayfa/yazarlar` ... | Prerender (SSG) |
| `pages/sepetim.vue` | `/sepetim` | Sadece tarayıcıda |
| `pages/favori-listem.vue` | `/favori-listem` | Sadece tarayıcıda |
| `pages/login.vue`, `uyeol.vue` | `/login`, `/uyeol` | SSR |
| `pages/hesabim.vue` | `/hesabim` | Sadece tarayıcıda |
| `pages/[...slug].vue` | bilinmeyen adresler | Ana sayfaya yönlendirir |

## Çalışan özellikler

- **Ana sayfa:** Kendiliğinden kayan banner ve ürün şeritleri, Günün Fırsatı, Keşfet, markalar, sekmeli
  Vitrin Ürünleri, 3 boyutlu "Haftanın En Çok Satan Kitapları" rafı, etkinlikler.
- **Header:** Kayan duyuru şeritleri, aşağı kaydırınca yapışan üst kısım, açılır mega menü.
- **Arama:** Yazarken sunucudan öneriler gelir (klavyeyle seçilebilir), arama sonuç sayfası.
- **Kategori sayfaları:** 200'den fazla kategori ve alt kategori, filtreler, sıralama, daha fazla göster.
- **Ürün sayfası:** Görsel, fiyat, sepete ekleme, favori, bilgi sekmeleri, benzer ürünler.
- **Sepet:** Süper Fırsatlar şeridi, seçim kutuları, adet, kademeli kargo çubuğu, indirim dökümü,
  sipariş sunucuya gönderilir.
- **Favoriler, üyelik (yerel), Hesabım (siparişler, gezilen sayfa sayısı).**

## Teslim etmeden önce

- **`node_modules`, `.nuxt` ve `.output` klasörlerini silin.** Bunlar büyüktür ve `npm install` /
  `npm run build` ile yeniden oluşur.
- `_eski-vite/` klasörü projenin Nuxt'tan önceki (Vite) hâlidir, teslimde gerekmez.
- Klasörü zip'leyip teslim edebilirsiniz. Açan kişinin `npm install` ve `npm run dev` yazması yeterlidir.
