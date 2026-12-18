// Bir bağlantı yazısını (ör. footer'daki "Kulaklıklar") sitedeki gerçek sayfaya çevirir.
// Header ve footer linkleri SUNUCUDA çözülür, arayüze hazır "to" adresiyle gider.
// Sıra: 1) elle belirlenmiş adres, 2) menüde aynı adlı alt kategori, 3) kategori adı, 4) bilgi sayfası, 5) arama.
import type { RouteTarget } from '../../../types'
import { db } from '../db'
import { slugify } from '../utils/text'

const words = (t: string): string => String(t || '').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g, ' ').trim()

const FIXED: Record<string, string> = {
  'sipariş takip': '/hesabim/siparislerim',
  'siparişler': '/hesabim/siparislerim',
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
  'kampanyalar': '/kampanyalar',
  'fantastik seriler': '/kampanya/harry-potter-25-yil',
  '1001 kitap': '/kategori/kitap/roman',
  'sizin için seçtiklerimiz': '/kategori/kitap/roman',
  'hediye kartları': '/sayfa/hediye-karti',
  'hediye kartı': '/sayfa/hediye-karti',
  'd r mağazalar': '/sayfa/magazalar',
  'yardım iletişim': '/yardim',
  'yardım': '/yardim',
  'sık sorulan sorular': '/yardim',
  'editörden seçimler': '/#kesfet',
  'kurumsal': '/sayfa/hakkimizda',
  'd r hakkında': '/sayfa/hakkimizda',
  'iletişim': '/sayfa/iletisim',
  'markalar': '/markalar',
  'harry potter': '/kategori/kitap/harry-potter-kitaplari',
  'd r üyeliği aydınlatma metni': '/sayfa/dr-uyeligi-aydinlatma-metni',
  'd r mağaza etkinlikleri': '/sayfa/magaza-etkinlikleri'
}

export function linkFor (label: string, preferCategory?: string): RouteTarget {
  const n = words(label)
  const fixed = FIXED[n]
  if (fixed) return fixed
  const { categories, pages } = db
  // Önce tercih edilen kategoride ara (footer'da "Kulaklıklar" Elektronik sütunundaysa elektroniğe gitsin)
  const ordered = preferCategory
    ? [...categories.filter((c) => c.slug === preferCategory), ...categories.filter((c) => c.slug !== preferCategory)]
    : categories
  for (const c of ordered) {
    for (const col of c.columns) {
      const l = col.links.find((x) => words(x.label) === n)
      if (l) return `/kategori/${c.slug}/${l.slug}`
    }
  }
  const cat = categories.find((c) => words(c.title) === n)
  if (cat) return cat.slug === 'kampanyalar' ? '/kampanyalar' : `/kategori/${cat.slug}`
  const slug = slugify(label)
  if (pages[slug]) return `/sayfa/${slug}`
  const page = Object.entries(pages).find(([, p]) => words(p.title) === n)
  if (page) return `/sayfa/${page[0]}`
  return { path: '/arama', query: { q: label } }
}

/** Footer sütun başlığından kategori adresi ("Kırtasiye" -> "ofis-kirtasiye") */
export function categoryForTitle (title: string): string | undefined {
  const n = words(title)
  return db.categories.find((c) => words(c.title).includes(n) || n.includes(words(c.title)))?.slug
}
