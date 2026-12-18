# AI-LOG: Yapay zeka kullanım kaydı

Bu projede kodlama ajanı olarak **Claude (Anthropic)** kullanıldı. Her kayıtta: ne istendi, yapay zeka ne yaptı,
benim kontrolüm ve kararım. Gizli anahtar, `.env` içeriği ve kişisel veri ajana verilmedi.

| # | Tarih | İstek | Yapay zekanın yaptığı | Kontrol / karar |
|---|---|---|---|---|
| 1 | 2026-12-07 | Vue + atomik tasarımla D&R ana sayfası; kodları adım adım görmek istiyorum | Vite + Vue 3 kurulumu, ilk atomlar (BaseButton, BaseIcon, BaseInput, BasePrice ...) | Her adımın kodunu okuyup onayladım, sonra devam ettirdim |
| 2 | 2026-12-07 | Moleküller ve organizmalar | ProductCard, SearchBar, AppHeader, CategoryMenu, BannerSlider, AppFooter | Tarayıcıda gerçek siteyle karşılaştırdım; "iskelet gibi" geri bildirimi verdim |
| 3 | 2026-12-07 | Piksel düzeyinde benzerlik | Gerçek sitedeki yazı boyutu, renk ve boşluklar ölçülüp CSS'e işlendi (header, menü, ürün kartı, kategori sayfası) | Ölçüleri kendi tarayıcımda kontrol ettim |
| 4 | 2026-12-07 | Hiçbir buton boş kalmasın | vue-router, Pinia; kategori, ürün detay, sepet, favori, giriş/kayıt, arama sayfaları | Sepet ve giriş akışını elle denedim |
| 5 | 2026-12-08 | Ana sayfa bölümleri gerçek sitedeki sırayla olsun | Keşfet, raflar, coverflow çok satanlar, etkinlikler, yapışkan header, otomatik kayan listeler | Kaydırma hızlarını gerçek siteyle karşılaştırdım |
| 6 | 2026-12-09 | Hoca şartları: backend, firewall, SSR, SSG, test | Proje Nuxt'a taşındı; sunucu API'si, firewall middleware, routeRules, Vitest testleri | `npm run dev` ile kendi bilgisayarımda çalıştırdım |
| 7 | 2026-12-09 | Kodları baştan öğrenmek istiyorum | Dosya dosya ders anlatımı (temeller, kök dosyalar, app kabuğu, atomlar ...) | Sunum için notlar aldım |
| 8 | 2026-12-18 | Resmi gereksinim PDF'i: projeyi buna göre yeniden düzenle | Eksik listesi ve plan çıkarıldı (TypeScript, ayrı Express API, Firebase, 4 layout, 15+ sayfa ...) | Planı onayladım, eski gereksiz kodların silinmesine izin verdim |
| 9 | 2026-12-18 | Telifli görseller | Gerçek ürün/banner görselleri kaldırıldı, CSS yer tutucular eklendi | "Yer tutucu görsele geç" kararını ben verdim |
| 10 | 2026-12-18 | Ayrı backend | `server-api/` Express + TypeScript: 22 GET ucu, filtre/sıralama/sayfalama, CORS, tutarlı hata kodları, firewall | API'yi tarayıcıdan ve testlerle denedim |
| 11 | 2026-12-18 | Üyelik ve veriler | Firebase Auth + Firestore katmanı, 6 koleksiyon, güvenlik kuralları, anahtar yoksa demo modu | Firebase projesini ve `.env`'i kendim oluşturdum (anahtarlar ajana verilmedi) |
| 12 | 2026-12-18 | Sayfa ve layout eksikleri | 4 layout, çok adımlı ödeme, sipariş onayı, hesap alt sayfaları, marka/kampanya, yardım, 404, modal/çekmeceler | Uçtan uca alışveriş akışını denedim |
| 13 | 2026-12-18 | Kalite kontrolü | TypeScript strict (0 hata), hydration uyarıları giderildi, 36 test, build ve generate başarılı | Komutları kendim çalıştırıp sonuçları kontrol ettim |
| 14 | 2026-12-18 | Commit geçmişi | Her adım ayrı, küçük commit olarak kaydedildi | Geçmişi `git log` ile inceledim |

## Notlar
- Yapay zekanın önerdiği her değişikliği çalıştırıp denedim; çalışmayan veya istemediğim kısımları geri bildirimle düzelttirdim.
- Sunumda canlı olarak ajana küçük bir değişiklik yaptırıp sonucu göstereceğim.
