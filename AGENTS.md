# AGENTS.md: Yapay zeka ajanları için proje kuralları

Bu dosya, projede çalışan kodlama ajanlarının (Claude Code vb.) uyması gereken kuralları anlatır.
İnsan geliştiriciler için de geçerlidir.

## Proje özeti
- Nuxt 4 (Vue 3, `<script setup lang="ts">`) + TypeScript strict. Arayüz `app/`, ayrı Express API `server-api/` (port 3001).
- Ortak tipler `types/` (alias `#types`), ortak kod `shared/` (alias `#shared`).
- Kullanıcı verisi Firebase Auth + Firestore; `.env`'de Firebase yoksa `app/services/localBackend.ts` (demo modu).

## Komutlar
- `npm run dev`: Nuxt (3000) + Express (3001) birlikte
- `npm run typecheck`: değişiklikten sonra mutlaka çalıştır, hata 0 olmalı
- `npm test`: Vitest; yeni iş mantığına test ekle
- `npm run build` / `npm run generate`: ikisi de hatasız bitmeli
- Klasör adında `&` olduğu için npm script'leri `node node_modules/...` ile çalışır; `npx` kısayollarına güvenme.

## Mimari kurallar
- **Atomik tasarım, bağımlılık sadece yukarı:** atoms → molecules → organisms → templates → pages.
  Atom başka bileşen import etmez. Molekül sadece atom (ve gerekirse küçük bir molekül) kullanır. Organizma asla sayfa import etmez.
- **Veri akışı:** ürün listesi/kart bileşenleri store'a dokunmaz; veriyi props ile alır, olayları emit ile gönderir.
  Store'ları sayfalar, layout'lar ve genel pencere organizmaları (modal/çekmece/toast) kullanır.
- Bileşenler **açıkça import edilir** (`components.dirs: []`); otomatik bileşen import'u kapalı.
- **`any` yasak.** Tipleri `types/` altına koy, hem Nuxt hem Express aynı tipi kullansın.
- Veri çekme: sayfada `useAsyncData` + store action; API çağrısı sadece `useApi()` üzerinden. Store'larda `useApi()` store oluşurken bir kez alınır (await sonrası Nuxt bağlamı kaybolur).
- Filtre/sıralama/sayfa URL query'de tutulur (`composables/useProducts.ts`); filtreleme API'de yapılır.
- Her yeni sayfa: render modunu `nuxt.config.ts > routeRules`'a ekle, herkese açıksa `useSeo()` çağır, yükleniyor/hata/boş durumlarını göster.
- Hata: olmayan kayıt için `toPageError()` (404 sayfası); HTTP `statusMessage` sadece ASCII.
- Kullanıcıya özel durum (sepet, oturum) SSR sayfalarda hydration'dan sonra yüklenir (`plugins/stores.client.ts`); bunu bozma.
- Express cevapları `{ data, meta? }`, hatalar `{ error: { status, code, message } }`; yeni uçta `HttpError` yardımcılarını kullan.
- Yorumlar ve kullanıcıya görünen metinler **Türkçe**; kod yorumları "neden"i anlatır (proje sözlü sunumda anlatılacak).

## Güvenlik ve gizlilik
- **Gizli anahtar, `.env` içeriği, Firebase gizli bilgisi ve kişisel veri koda, commit'e ve ajan bağlamına konmaz.** Ayarlar `runtimeConfig` + `.env`; örnek değerler `.env.example`.
- Firestore kurallarını (`firestore.rules`) gevşetme; yeni koleksiyon eklersen kuralını da yaz.
- Firewall kurallarını (`server-api/src/middleware/firewall.ts`) değiştirirsen testlerini güncelle.
- Telif: gerçek siteye ait fotoğraf, logo, banner, ikon dosyası ekleme; yer tutucu (CSS/SVG) kullan.

## Commit
- Küçük, tek amaçlı commit'ler; mesaj İngilizce, emir kipinde ve kısa.
- Her yapay zeka destekli değişiklik `AI-LOG.md`'ye kısa bir kayıt olarak eklenir.
