// Sunucu yardımcısı: Bir bağlantı yazısını (ör. footer'daki "Kulaklıklar") sitedeki gerçek sayfaya çevirir.
// Header ve footer linkleri bu fonksiyonla SUNUCUDA çözülür, bileşenlere hazır "to" adresiyle gider.
// 1) Menüde aynı adlı alt kategori varsa oraya, 2) kategori adıysa kategoriye, 3) bilgi sayfasıysa /sayfa/..., 4) yoksa aramaya.
import { db } from './db.js'
const { categories, pages } = db

const norm = (t) => String(t || '').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g, ' ').trim()
export const slugify = (t) => norm(t)
  .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
  .replace(/\s+/g, '-')

// Bazı yazıların gideceği yer elle belirlenmiş (menüdeki adı farklı olanlar)
const FIXED = {
  'sipariş takip': '/hesabim',
  'siparişler': '/hesabim',
  'e kitap': '/kategori/kitap/e-kitaplar',
  'eğitim başvuru': '/kategori/egitim-kitaplari/sozluk-atlas-imla-kilavuzu',
  'araştırma ve tarih': '/kategori/kitap/arastirma-tarih',
  'ders ve sınav kitapları': '/kategori/egitim-kitaplari',
  'çocuk ve gençlik': '/kategori/cocuk-kitaplari',
  'yabancı dilde kitaplar': '/kategori/yabanci-dilde-kitaplar',
  'oyun konsol': '/kategori/oyun-konsol',
  'eğitim oyuncakları': '/kategori/hobi-oyuncak/egitici-oyuncaklar',
  'birleştir ve oyna setleri': '/kategori/hobi-oyuncak/yapi-oyuncaklari',
  '0 3 yaş oyuncakları': '/kategori/hobi-oyuncak/peluslar',
  'hobi': '/kategori/hobi-oyuncak/maketler',
  'okul çantası matara': '/kategori/ofis-kirtasiye/ilk-ve-ortaokul-cantalari',
  'sanatsal malzemeler': '/kategori/ofis-kirtasiye/boya-ve-resim-malzemeleri',
  'keşfet': '/#kesfet',
  'fantastik seriler': '/arama?q=Harry Potter',
  '1001 kitap': '/kategori/kitap/roman',
  'sizin için seçtiklerimiz': '/kategori/kitap/roman',
  'hediye kartları': '/sayfa/hediye-karti',
  'hediye kartı': '/sayfa/hediye-karti',
  'd r mağazalar': '/sayfa/magazalar',
  'yardım iletişim': '/sayfa/islem-rehberi',
  'editörden seçimler': '/#kesfet',
  'kurumsal': '/sayfa/dr-hakkinda',
  'harry potter': '/kategori/kitap/harry-potter-kitaplari',
  'd r üyeliği aydınlatma metni': '/sayfa/dr-uyeligi-aydinlatma-metni',
  'd r mağaza etkinlikleri': '/sayfa/magaza-etkinlikleri'
}

export function linkFor (label, preferCategory) {
  const n = norm(label)
  if (FIXED[n]) return FIXED[n]
  // Önce tercih edilen kategoride ara (footer'da "Kulaklıklar" Elektronik sütununda elektroniğe gitsin)
  const ordered = preferCategory
    ? [...categories.filter((c) => c.slug === preferCategory), ...categories.filter((c) => c.slug !== preferCategory)]
    : categories
  for (const c of ordered) {
    for (const col of c.columns || []) {
      const l = col.links.find((x) => norm(x.label) === n)
      if (l) return `/kategori/${c.slug}/${l.slug}`
    }
  }
  const cat = categories.find((c) => norm(c.title) === n)
  if (cat) return `/kategori/${cat.slug}`
  const slug = slugify(label)
  if (pages[slug]) return `/sayfa/${slug}`
  const page = Object.entries(pages).find(([, p]) => norm(p.title) === n)
  if (page) return `/sayfa/${page[0]}`
  return { path: '/arama', query: { q: label } }
}

// Footer sütun başlığından kategori adı (ör. "Kırtasiye" -> ofis-kirtasiye)
export function categoryForTitle (title) {
  const n = norm(title)
  return categories.find((c) => norm(c.title).includes(n) || n.includes(norm(c.title)))?.slug
}
