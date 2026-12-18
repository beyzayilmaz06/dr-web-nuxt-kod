# D&R Klonu: Nuxt e-ticaret ders projesi

Bu proje, **dr.com.tr** sitesinin arayüzünü örnek alarak **Nuxt 4 (Vue 3) + TypeScript** ile hazırlanmış bir **ders ödevidir**.
Ticari bir amacı yoktur ve internette yayınlanmaz; sadece bu bilgisayarda (`127.0.0.1`) çalışır. Kod sıfırdan yazılmıştır.
Gerçek siteden yalnızca ölçüler (yazı boyutu, renk, boşluk), kategori adları ve örnek ürün bilgileri alınmıştır.
**Gerçek ürün fotoğrafı, banner, logo veya ikon kullanılmaz**: kapaklar ve kutular CSS ile çizilen yer tutucudur.

> Ödeme, kargo ve sipariş işlemleri **demodur**. Kart bilgisi saklanmaz, para çekilmez.

## Kurulum ve çalıştırma

Gereken: Node.js 20 veya üzeri.

```bash
npm install
npm run dev
```

`npm run dev` iki sunucuyu birlikte açar:

| Sunucu | Adres | Klasör |
|---|---|---|
| Nuxt (arayüz, SSR) | http://127.0.0.1:3000 | `app/` |
| Express API (veri) | http://127.0.0.1:3001/api | `server-api/` |

Diğer komutlar:

| Komut | Ne yapar |
|---|---|
| `npm run build` | Üretim derlemesi (Express API'yi kendisi açar, SSG sayfaları üretir) |
| `npm start` | Derlenmiş siteyi ve API'yi birlikte çalıştırır |
| `npm run generate` | Statik çıktı (`.output/public`): SSG sayfaları + CSR sayfalar için `200.html` |
| `npm test` | Vitest birim testleri (36 test) |
| `npm run typecheck` | TypeScript kontrolü (Nuxt + Express + betikler) |
| `npm run seed:firebase` | Firebase'e test kullanıcısı, adres, sipariş ve yorum yükler |

### Firebase (isteğe bağlı) ve demo modu

`.env` dosyasında Firebase ayarı **yoksa** site **demo modunda** çalışır: üyelik, sepet, favoriler, adresler ve
siparişler tarayıcının localStorage'ında tutulur. Hazır test hesabı: **demo@ornek.com / Demo1234** (örnek siparişi vardır).

Firebase ile çalıştırmak için:

1. https://console.firebase.google.com adresinde proje açın, bir **Web uygulaması** ekleyin.
2. **Authentication > Sign-in method > Email/Password**'ü açın.
3. **Firestore Database** oluşturun, **Rules** sekmesine `firestore.rules` dosyasının içeriğini yapıştırıp yayınlayın
   (ya da Firebase CLI ile `firebase deploy --only firestore:rules`).
4. `.env.example` dosyasını `.env` adıyla kopyalayın, `NUXT_PUBLIC_FIREBASE_*` değerlerini Firebase konsolundaki
   web uygulaması ayarlarından doldurun. **`.env` git'e gönderilmez.**
5. `npm run seed:firebase` ile test kullanıcısını (`SEED_USER_EMAIL` / `SEED_USER_PASSWORD`) ve örnek siparişi yükleyin.

## Klasör yapısı

```
app/                      Nuxt uygulaması (srcDir)
  app.vue                 kök: site verisi, sayaç, genel pencereler
  error.vue               404 ve genel hata sayfası
  layouts/                default, auth, checkout (adım göstergesi), account (yan menü)
  pages/                  dosya tabanlı rotalar (aşağıdaki tablo)
  components/
    atoms/        (17)    BaseButton, BaseInput, BaseIcon, BaseRating, ProductImage ...
    molecules/    (20)    ProductCard, SearchBar, CartItem, FormField, Pagination, ModalShell ...
    organisms/    (37)    AppHeader, FilterSidebar, ProductGrid, CheckoutSummary, LoginModal ...
    templates/    (2)     HomeTemplate, ListingTemplate
  composables/    (10)    useApi, useProducts, useFormValidation, useAuth, useCart, useToast, useSeo ...
  stores/         (8)     auth, cart, favorites, catalog, ui, account, site, counter (Pinia setup store)
  middleware/     (3)     auth, guest, cart-not-empty
  plugins/                firebase.client.ts, stores.client.ts
  services/               backend.ts (arayüz), firebaseBackend.ts, localBackend.ts (demo modu)
  utils/                  format, color, errors, orders, smoothScroll
server-api/               AYRI Express API (TypeScript, port 3001)
  data/*.json             katalog (746 ürün), kategoriler, markalar, kampanyalar, yorumlar, sayfalar ...
  src/app.ts              Express uygulaması (CORS, firewall, hata yakalayıcı)
  src/routes/             site, catalog, brands, orders
  src/services/           iş mantığı (filtre, sıralama, sayfalama, arama, sipariş tutarı)
  src/middleware/         firewall.ts, errors.ts
server/middleware/        Nuxt sunucusunun firewall'u (Express ile aynı kurallar)
shared/shipping.ts        kargo kuralı: tarayıcı ve API aynı kodu kullanır
types/                    ortak TypeScript tipleri (Nuxt ve Express birlikte kullanır)
tests/                    Vitest testleri
scripts/                  with-api.mjs (build sırasında API'yi açar), seed-firebase.ts
firestore.rules           Firestore güvenlik kuralları
```

**Bağımlılık yönü** sadece yukarı doğrudur: atom hiçbir bileşeni, molekül sadece atomları (ve küçük bir molekülü),
organizma atom/molekülleri, template organizmaları kullanır. Ürün listesi bileşenleri store'a dokunmaz:
veriyi **props** ile alır, kullanıcı işlemlerini **emit** ile sayfaya gönderir; sayfa store'u çağırır.

## Render stratejisi

| Mod | Rotalar | Neden |
|---|---|---|
| **SSR** | `/`, `/kategori/**`, `/urun/**`, `/arama`, `/marka/**`, `/markalar`, `/kampanyalar`, `/kampanya/**` | Herkese açık, arama motorunda görünmesi gereken ve fiyat/stok gibi sık değişen içerik. HTML sunucuda veriyle birlikte üretilir, ilk açılış hızlıdır. |
| **SSG (prerender)** | `/sayfa/**` (34 bilgi sayfası: hakkımızda, iletişim, gizlilik, iade, kullanım koşulları ...), `/yardim` | İçerik nadiren değişir; build sırasında bir kez HTML'e çevrilir, her istekte yeniden üretilmez. |
| **CSR** | `/sepetim`, `/odeme`, `/siparis-onay/**`, `/hesabim/**`, `/login`, `/uyeol`, `/sifremi-unuttum` | Kişiye özel ve giriş gerektiren sayfalar. Veri tarayıcıda (Firebase / localStorage); sunucuda üretmenin faydası yok, SEO gerekmez. |

Ayarlar `nuxt.config.ts > routeRules` içinde. SSR sayfalarda kullanıcıya özel bilgi (sepet sayısı, isim)
**hydration bittikten sonra** yüklenir (`plugins/stores.client.ts`), bu yüzden hydration uyuşmazlığı olmaz.

## Sayfalar

| Adres | Dosya | Açıklama |
|---|---|---|
| `/` | `pages/index.vue` | Ana sayfa (slider, günün fırsatı, raflar, markalar, etkinlikler) |
| `/kategori/:category/:sub?` | `pages/kategori/[category]/[[sub]].vue` | Kategori vitrini veya filtre/sıralama/sayfalamalı liste |
| `/arama?q=` | `pages/arama.vue` | Arama sonuçları (filtreli) |
| `/urun/:id` | `pages/urun/[id].vue` | Ürün detayı: galeri, varyant, adet, yorumlar, benzer ürünler |
| `/markalar`, `/marka/:slug` | `pages/markalar.vue`, `pages/marka/[slug].vue` | Marka listesi ve marka sayfası |
| `/kampanyalar`, `/kampanya/:slug` | `pages/kampanyalar.vue`, `pages/kampanya/[slug].vue` | Kampanyalar |
| `/sepetim` | `pages/sepetim.vue` | Sepet (seçim, adet, kargo bedava çubuğu) |
| `/odeme` | `pages/odeme.vue` | Ödeme: Adres → Kargo → Ödeme (doğrulamalı kart formu) |
| `/siparis-onay/:id` | `pages/siparis-onay/[id].vue` | Sipariş onayı |
| `/login`, `/uyeol`, `/sifremi-unuttum` | `pages/login.vue` ... | Giriş, kayıt, şifre sıfırlama |
| `/hesabim` (iç içe) | `pages/hesabim.vue` + `pages/hesabim/*` | Kullanıcı bilgileri, siparişlerim (liste + detay), adreslerim, favorilerim, yorumlarım |
| `/sayfa/:slug` | `pages/sayfa/[slug].vue` | Hakkımızda, İletişim (form), Gizlilik, İade ve Değişim, Kullanım Koşulları, Markalar/Yazarlar A-Z, Mağazalar ... |
| `/yardim` | `pages/yardim.vue` | Sık sorulan sorular (arama + akordeon) |
| diğer her adres | `pages/[...slug].vue` + `error.vue` | 404 sayfası (gerçek 404 durum kodu) |

Ek arayüz parçaları: mini sepet çekmecesi, mobil menü, mobil filtre paneli, adres ekle/düzenle penceresi,
giriş penceresi, hızlı bakış penceresi, bildirim (toast). Pencereler `organisms/GlobalOverlays.vue` içinde, `ui` store ile açılır.

## Express API

Cevap biçimi her uçta aynı: başarılıysa `{ data, meta? }`, hata olursa `{ error: { status, code, message } }`
(`BAD_REQUEST` 400, `FORBIDDEN` 403, `NOT_FOUND` 404, `METHOD_NOT_ALLOWED` 405, `PAYLOAD_TOO_LARGE` 413,
`TOO_MANY_REQUESTS` 429, `INTERNAL` 500). Veriler `server-api/data/*.json` dosyalarından açılışta RAM'e yüklenir
(json-server kullanılmaz). Tipler `types/` klasöründen gelir, Nuxt da aynı tipleri kullanır.

| Uç | Açıklama |
|---|---|
| `GET /api/health` | sağlık kontrolü |
| `GET /api/site`, `/home`, `/banners` | ortak site verisi, ana sayfa, slider |
| `GET /api/categories`, `/categories/:slug`, `/listing` | kategoriler, kategori sayfası bilgisi |
| `GET /api/products` | **filtre** (kategori, yayınevi, yazar, fiyat aralığı, puan ...), **sıralama** (`sort`), **sayfalama** (`page`, `limit`) |
| `GET /api/products/:id`, `/:id/similar`, `/:id/reviews` | ürün detayı, benzerler, yorumlar |
| `GET /api/search`, `/search/suggest` | arama (**filtre + sıralama + sayfalama**), öneriler |
| `GET /api/brands`, `/brands/:slug`, `/brands/:slug/products` | markalar |
| `GET /api/campaigns`, `/campaigns/:slug`, `/campaigns/:slug/products` | kampanyalar |
| `GET /api/pages/:slug`, `/faq`, `/shipping-options` | bilgi sayfaları, SSS, kargo seçenekleri |
| `POST /api/orders/quote` | sipariş tutarını sunucudaki fiyatlarla hesaplar |

**CORS** sadece `http://127.0.0.1:3000` ve `http://localhost:3000` adreslerine izin verir (`CORS_ORIGINS` ile değişir).
**Firewall** (`server-api/src/middleware/firewall.ts`): IP izin listesi (sadece bu bilgisayar), izinli metotlar
(GET/HEAD/POST/OPTIONS), şüpheli adres engeli (`../`, `.env`, `<script>` ...), 20 KB gövde sınırı,
dakikada istek sınırı (rate limit) ve güvenlik başlıkları. Nuxt sunucusu da aynı kuralları kullanır (`server/middleware/firewall.ts`).

## Firestore

| Koleksiyon | İçerik | Kural |
|---|---|---|
| `users/{uid}` | profil | sadece sahibi |
| `carts/{uid}` | sepet | sadece sahibi |
| `favorites/{uid}` | favoriler | sadece sahibi |
| `addresses` | adresler (`uid` alanı) | sadece sahibi; sahiplik değiştirilemez |
| `orders` | siparişler (`uid` alanı) | sahibi oluşturur/okur; değiştirilemez, silinemez |
| `reviews` | ürün yorumları | herkes okur; sahibi yazar/siler; puan 1-5 |

## Formlar ve doğrulama

`composables/useFormValidation.ts` ile: **giriş**, **kayıt** (şifre kuralları, sözleşme onayı), **adres**,
**ödeme** (kart numarası Luhn kontrolü, son kullanma tarihi, CVC), ayrıca profil, yorum, iletişim ve şifre sıfırlama.
Hata mesajları alanın altında, `aria-invalid` ile gösterilir.

## Duyarlı tasarım ve erişilebilirlik

Ana kırılımlar: **1024px** (tablet: filtre paneli çekmeceye geçer, iki sütunlu sayfalar tek sütuna iner),
**768px** (kategori menüsü mobil çekmeceye geçer), **600px** (telefon: tek sütun formlar).
Klavye ile "İçeriğe geç" bağlantısı, odak çerçevesi, Esc ile kapanan pencereler, klavyeyle seçilebilen yıldız puanı,
`aria-label`'lı ikon butonları, `prefers-reduced-motion` desteği.

## Testler

`npm test`: firewall kuralları, Express uç noktaları (supertest), form doğrulama (Luhn, tarih), kargo kuralı,
atom/molekül bileşenleri, Pinia store'ları ve filtre ↔ adres dönüşümü.

## Bilinen eksikler

- Ödeme gerçek değildir; banka/3D Secure entegrasyonu yoktur.
- Görseller yer tutucudur (telif nedeniyle gerçek fotoğraf yok).
- Sipariş durumunu değiştiren bir yönetici paneli yoktur (yeni siparişler "Hazırlanıyor" kalır).
- `npm run generate` SSR sayfalarını statik üretmez; tam site için `npm run build` + `npm start` kullanılır.
- i18n ve karanlık tema yapılmadı; Lighthouse ölçümü raporda ayrıca verilecek.
