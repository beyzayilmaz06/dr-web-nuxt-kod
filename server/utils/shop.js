// İş mantığı (service) katmanı: API uçlarının döndürdüğü verileri RAM'deki JSON'lardan hazırlar.
// Ürün listeleri, kategori vitrinleri, arama, ürün detayı, bilgi sayfaları burada üretilir.
// Böylece tarayıcıya sadece o sayfanın ihtiyaç duyduğu veri gider (bütün katalog değil).
import { db } from './db.js'
import { linkFor, categoryForTitle } from './links.js'

const { catalog, products, categories, landing, pages } = db
const norm = (t) => String(t || '').toLocaleLowerCase('tr')

/* ------------------------------------------------------------------ */
/* Site geneli: header, menü, footer                                   */
/* ------------------------------------------------------------------ */
export function getSite () {
  return {
    announcement: db.site.announcement,
    announcementBars: db.site.announcementBars,
    // Üst link şeridi: yazı + gideceği adres (adres sunucuda çözülür)
    topLinks: db.site.topLinks.map((label) => ({ label, to: linkFor(label) })),
    categories,
    footer: {
      ...db.footer,
      columns: db.footer.columns.map((col) => ({
        title: col.title,
        to: linkFor(col.title),
        links: col.links.map((label) => ({ label, to: linkFor(label, categoryForTitle(col.title)) }))
      }))
    }
  }
}

/* ------------------------------------------------------------------ */
/* Ana sayfa                                                           */
/* ------------------------------------------------------------------ */
// Raflar gerçek sitedeki gibi 15 ürün: verideki listeye katalogdan uygun ürünler eklenir
const fill = (list, pool, n = 15) => {
  const ids = new Set(list.map((p) => p.id))
  return [...list, ...pool.filter((p) => !ids.has(p.id) && ids.add(p.id))].slice(0, n)
}

export function getHome () {
  // "Vitrin" sekmesi gerçek sitedeki gibi karışık: diğer sekmelerden sırayla birer ürün
  const tabs = Object.entries(products.showcase).filter(([k]) => k !== 'Vitrin').map(([, v]) => v)
  const mix = []
  for (let i = 0; mix.length < 15 && i < 20; i++) tabs.forEach((t) => { if (t[i] && mix.length < 15) mix.push(t[i]) })

  const byFav = [...catalog].sort((a, b) => b.favCount - a.favCount)
  return {
    slides: db.slides,
    deals: products.deals,
    discover: db.discover,
    events: db.events,
    home: db.home,
    trendCovers: products.trendCovers,
    showcaseTabs: products.showcaseTabs,
    showcase: { ...products.showcase, Vitrin: mix },
    lists: {
      forYou: fill(products.forYou, byFav.filter((p) => p.format)),
      newest: fill(products.newest, [...catalog].sort((a, b) => a.addedDays - b.addedDays)),
      perfumes: fill(products.perfumes, catalog.filter((p) => p.tags?.includes('ev-ve-yasam/parfum'))),
      manga: fill(products.manga, catalog.filter((p) => p.tags?.includes('kitap/manga') || p.tags?.includes('kitap/cizgi-roman'))),
      shelf: fill(products.shelf, byFav.filter((p) => p.format && p.category === 'kitap'), 20),
      featured: fill(products.featured, [...catalog].filter((p) => p.format).sort((a, b) => a.addedDays - b.addedDays)),
      toys: fill([], byFav.filter((p) => p.category === 'hobi-oyuncak' || p.tags?.some((t) => t.startsWith('hobi-oyuncak')))),
      weeklyDeals: fill(products.weeklyDeals, catalog.filter((p) => p.oldPrice && !p.format))
    },
    // "Evine Güç Katan Markalar" ürünleri
    brandProducts: catalog.filter((p) => ['ev-ve-yasam/kucuk-ev-aletleri', 'ev-ve-yasam/tefal', 'elektronik/philips', 'ev-ve-yasam/utuler'].some((t) => p.tags?.includes(t))).slice(0, 12)
  }
}

/* ------------------------------------------------------------------ */
/* Arama                                                               */
/* ------------------------------------------------------------------ */
export function search (q) {
  const words = norm(q).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return catalog.filter((p) => {
    const hay = norm(`${p.title} ${p.author} ${p.publisher}`)
    return words.every((w) => hay.includes(w))
  })
}

// Arama kutusunun altındaki öneriler (en fazla 6, aynı adlı ürün bir kez)
export function suggest (q, limit = 6) {
  if (norm(q).trim().length < 2) return []
  const seen = new Set()
  return search(q).filter((p) => !seen.has(p.title) && seen.add(p.title)).slice(0, limit)
    .map(({ id, title, author, publisher }) => ({ id, title, author, publisher }))
}

/* ------------------------------------------------------------------ */
/* Kategori / alt kategori / arama sonuç sayfası                       */
/* ------------------------------------------------------------------ */
const subLabelOf = (category, sub) => {
  if (!sub) return ''
  for (const col of category?.columns || []) {
    const l = col.links.find((x) => x.slug === sub)
    if (l) return l.label
  }
  // Menüde olmayan alt kategori: vitrin verisindeki adı ya da adresten üretilen ad
  const path = `/kategori/${category?.slug}/${sub}`
  const lp = landing[category?.slug] || {}
  const hit = [...(lp.cats || []), ...(lp.featured || [])].find((x) => x[1] === path)
  if (hit) return hit[0]
  return sub.split('-').map((w) => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)).join(' ')
}

// Örnek veride stok bilgisi yok: her 17. ürünü "tükendi" sayıyoruz
const withStock = (p) => ({ ...p, soldOut: p.id % 17 === 0 })

export function getListing ({ category: catSlug, sub = '', q = '', kat = '' }) {
  // Arama modu: /arama?q=...&kat=...
  if (q) {
    const hits = search(q)
    const category = categories.find((c) => c.slug === kat) || null
    return {
      mode: 'search',
      category,
      subLabel: '',
      items: hits.filter((p) => !category || p.category === category.slug).map(withStock),
      searchCats: categories
        .map((c) => ({ slug: c.slug, title: c.title, count: hits.filter((p) => p.category === c.slug).length }))
        .filter((c) => c.count)
    }
  }

  const category = categories.find((c) => c.slug === catSlug) || null
  if (!category) return { mode: 'notFound' }

  // Kampanyalar ana sayfası ve ana kategori vitrinleri (alt kategori yoksa)
  if (!sub && catSlug === 'kampanyalar') return { mode: 'campaigns', category, campaigns: getCampaigns() }
  if (!sub && landing[catSlug]) return { mode: 'landing', category, landing: getLanding(category) }

  // Ürün listesi: tags = ürünün listelendiği "kategori" ve "kategori/alt-kategori" adları
  const all = catalog.filter((p) => p.category === catSlug || p.tags?.includes(catSlug))
  const inSub = sub ? all.filter((p) => (p.tags?.length ? p.tags.includes(catSlug + '/' + sub) : p.sub === sub)) : all
  return {
    mode: 'list',
    category,
    subLabel: subLabelOf(category, sub),
    // Alt kategoride ürün yoksa kategorinin tümü gösterilir
    items: (inSub.length ? inSub : all).map(withStock)
  }
}

/* ------------------------------------------------------------------ */
/* Ana kategori vitrin sayfası (ör. /kategori/kitap)                   */
/* ------------------------------------------------------------------ */
// pick: 'kategori/alt' etiketi ya da 'q:Kelime' (başlık/yayınevi/yazar araması)
const findPick = (pick) => {
  if (!pick) return null
  if (pick.startsWith('q:')) {
    const q = norm(pick.slice(2))
    return catalog.find((p) => norm(`${p.title} ${p.publisher} ${p.author}`).includes(q)) || null
  }
  return catalog.find((p) => p.tags?.includes(pick) || `${p.category}/${p.sub}` === pick) || null
}
// Banner kutularında daha net görünsün diye büyük boy görsel
const big = (img) => String(img || '').replace('/180x245-0/', '/600x600-0/')
const pickImage = (pick) => big(findPick(pick)?.image)

export function getLanding (category) {
  const data = landing[category.slug]
  const slug = category.slug
  const items = catalog.filter((p) => p.category === slug || p.tags?.includes(slug))
  const listFor = (source) => {
    if (source === 'forYou') return [...items].sort((a, b) => ((b.rating || 0) * 1000 + b.favCount) - ((a.rating || 0) * 1000 + a.favCount)).slice(0, 15)
    if (source === 'newest') return [...items].sort((a, b) => (a.addedDays - b.addedDays) || (b.id - a.id)).slice(0, 15)
    if (source === 'popular' || source === 'category') return items.slice(0, 15)
    const tagged = catalog.filter((p) => p.tags?.includes(source))
    return (tagged.length ? tagged : items).slice(0, 15)
  }
  const box = ([title, subtitle, to, color, pick]) => ({ title, subtitle, to, color, productImage: pickImage(pick) })
  const three = (key) => (data[key] || []).map(([title, to, color, pick]) => ({ title, to, color, productImage: pickImage(pick) }))
  const lists = (data.lists || []).map(([title, to, source, coverTitle, coverColor], i) => {
    const list = listFor(source)
    return { key: i, title, to, products: list, cover: coverTitle ? { title: coverTitle, color: coverColor || '#084793', productImage: big(list[0]?.image) } : null }
  })
  return {
    cats: (data.cats || []).map(([label, to]) => ({ label, to })),
    featured: (data.featured || []).map(([label, to, pick]) => ({ label, to, product: findPick(pick) })),
    // 6. alan varsa orijinal banner görseli (public/images/banners/...) kullanılır
    slides: (data.slides || []).map(([title, subtitle, to, color, pick, banner], i) => ({
      id: i, title, subtitle, to, color, banner, productImage: banner ? '' : pickImage(pick)
    })),
    wide: (data.wide || []).map(box),
    four: (data.four || []).map(box),
    tiles: (data.tiles || []).map(([title, to, color, pick]) => ({ title, to, color, productImage: pickImage(pick) })),
    three: three('three'),
    three2: three('three2'),
    sections: (data.sections || []).map(([title, to, tag]) => ({ title, to, products: listFor(tag) })),
    // three2 (ikinci üçlü kutu sırası) ilk kapaklı raftan sonra gelir: gerçek sitedeki sıra
    listsBefore: data.three2 ? lists.slice(0, 1) : [],
    listsAfter: data.three2 ? lists.slice(1) : lists
  }
}

// "D&R Güncel Kampanyalar" (/kategori/kampanyalar): vitrinlerdeki slider ve kampanya kutuları (ilk 24)
export function getCampaigns () {
  const list = []
  for (const [slug, d] of Object.entries(landing)) {
    if (slug.startsWith('_')) continue
    for (const [title, subtitle, to, color, pick] of d.slides || []) list.push({ title, subtitle, to, color, productImage: pickImage(pick) })
  }
  for (const [title, to, color, pick] of landing.kitap?.tiles || []) list.push({ title, subtitle: '', to, color, productImage: pickImage(pick) })
  const seen = new Set()
  return list.filter((t) => !seen.has(t.title) && seen.add(t.title)).slice(0, 24)
}

/* ------------------------------------------------------------------ */
/* Ürün detay                                                          */
/* ------------------------------------------------------------------ */
export function getProduct (id) {
  const product = db.productsById.get(String(id))
  if (!product) return null
  const category = categories.find((c) => c.slug === (product.category || 'kitap'))
  let sub = null
  for (const col of category?.columns || []) {
    const l = col.links.find((x) => x.slug === product.sub)
    if (l) { sub = l; break }
  }
  // Benzer ürünler: aynı kategoriden 10 ürün (her açılışta aynı)
  const pool = product.category ? catalog.filter((p) => p.category === product.category && p.id !== product.id) : catalog.filter((p) => p.category === 'kitap')
  const start = Number(String(product.id).slice(-2)) % Math.max(1, pool.length - 10)
  return {
    product,
    category: category ? { id: category.id, slug: category.slug, title: category.title } : null,
    sub,
    similar: pool.slice(start, start + 10)
  }
}

// Ürün listesi (filtreli): /api/products?discounted=1&limit=20
export function listProducts ({ discounted, limit = 20 }) {
  let list = catalog
  if (discounted) list = list.filter((p) => p.oldPrice && p.oldPrice > p.price)
  return list.slice(0, Math.min(Number(limit) || 20, 100))
}

/* ------------------------------------------------------------------ */
/* Bilgi sayfaları (/sayfa/:slug)                                      */
/* ------------------------------------------------------------------ */
const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'))
const AZ_LISTS = {
  brands: () => uniq(catalog.filter((p) => !p.format && p.category !== 'muzik').map((p) => p.publisher)),
  publishers: () => uniq(catalog.filter((p) => p.format).map((p) => p.publisher)),
  authors: () => uniq(catalog.filter((p) => p.format).flatMap((p) => String(p.author || '').split(/,\s*/)))
}
const countOf = (n) => catalog.filter((p) => p.publisher === n || String(p.author || '').split(/,\s*/).includes(n)).length

export function getInfoPage (slug) {
  const page = pages[slug]
  if (!page) return null
  const names = AZ_LISTS[page.list] ? AZ_LISTS[page.list]() : []
  return {
    page,
    // A-Z listesi: her isim ve ürün sayısı
    names: names.map((name) => ({ name, count: countOf(name) })),
    // Üstteki yuvarlak "öne çıkanlar": en çok ürünü olan 14 isim
    featured: names.filter((n) => !/^(kolektif|lego)$/i.test(n)).sort((a, b) => countOf(b) - countOf(a)).slice(0, 14)
  }
}
