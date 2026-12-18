// Kategori sayfası meta bilgisi ve ana kategori vitrinleri (ör. /kategori/kitap).
import type { Category, Landing, LandingBox, ListingResponse, Product } from '../../../types'
import { db } from '../db'
import { norm } from '../utils/text'
import { categoryPool, findCategory, searchCategories } from './products'

/** pick: 'kategori/alt' etiketi ya da 'q:Kelime' (başlık/yayınevi/yazar araması) */
const findPick = (pick: string | undefined): Product | null => {
  if (!pick) return null
  if (pick.startsWith('q:')) {
    const q = norm(pick.slice(2))
    return db.catalog.find((p) => norm(`${p.title} ${p.publisher} ${p.author}`).includes(q)) ?? null
  }
  return db.catalog.find((p) => p.tags.includes(pick) || `${p.category}/${p.sub}` === pick) ?? null
}
const pickImage = (pick: string | undefined): string => findPick(pick)?.image ?? ''

/** Menüde olmayan alt kategori: vitrin verisindeki adı ya da adresten üretilen ad */
export function subLabelOf (category: Category, sub: string): string {
  if (!sub) return ''
  for (const col of category.columns) {
    const l = col.links.find((x) => x.slug === sub)
    if (l) return l.label
  }
  const path = `/kategori/${category.slug}/${sub}`
  const lp = db.landing[category.slug]
  const hit = [...(lp?.cats ?? []), ...(lp?.featured ?? [])].find((x) => x[1] === path)
  if (hit) return hit[0]
  return sub.split('-').map((w) => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)).join(' ')
}

export function getLanding (category: Category): Landing | null {
  const data = db.landing[category.slug]
  if (!data) return null
  const items = categoryPool(category.slug)
  const listFor = (source: string): Product[] => {
    if (source === 'forYou') return [...items].sort((a, b) => (b.rating * 1000 + b.favCount) - (a.rating * 1000 + a.favCount)).slice(0, 15)
    if (source === 'newest') return [...items].sort((a, b) => (a.addedDays - b.addedDays) || (b.id - a.id)).slice(0, 15)
    if (source === 'popular' || source === 'category') return items.slice(0, 15)
    const tagged = db.catalog.filter((p) => p.tags.includes(source))
    return (tagged.length ? tagged : items).slice(0, 15)
  }
  const box = ([title, subtitle, to, color, pick]: [string, string, string, string, string]): LandingBox =>
    ({ title, subtitle, to, color, productImage: pickImage(pick) })
  const small = ([title, to, color, pick]: [string, string, string, string]): LandingBox =>
    ({ title, to, color, productImage: pickImage(pick) })
  const lists = (data.lists ?? []).map(([title, to, source, coverTitle, coverColor], i) => {
    const products = listFor(source)
    return {
      key: i, title, to, products,
      cover: coverTitle ? { title: coverTitle, color: coverColor || '#084793', productImage: products[0]?.image ?? '' } : null
    }
  })
  return {
    cats: (data.cats ?? []).map(([label, to]) => ({ label, to })),
    featured: (data.featured ?? []).map(([label, to, pick]) => ({ label, to, product: findPick(pick) })),
    slides: (data.slides ?? []).map(([title, subtitle, to, color, pick], i) => ({ id: i, title, subtitle, to, color, productImage: pickImage(pick) })),
    wide: (data.wide ?? []).map(box),
    four: (data.four ?? []).map(box),
    tiles: (data.tiles ?? []).map(small),
    three: (data.three ?? []).map(small),
    three2: (data.three2 ?? []).map(small),
    sections: (data.sections ?? []).map(([title, to, tag]) => ({ title, to, products: listFor(tag) })),
    // İkinci üçlü kutu sırası ilk kapaklı raftan sonra gelir (gerçek sitedeki sıra)
    listsBefore: data.three2 ? lists.slice(0, 1) : [],
    listsAfter: data.three2 ? lists.slice(1) : lists
  }
}

/** GET /api/listing: sayfanın türü (vitrin mi liste mi), kategori ve başlık. Ürünler /api/products'tan gelir. */
export function getListingMeta ({ category: catSlug = '', sub = '', q = '' }: { category?: string; sub?: string; q?: string }): ListingResponse | null {
  if (q) return { mode: 'search', category: null, subLabel: '', searchCats: searchCategories(q) }
  const category = findCategory(catSlug)
  if (!category) return null
  if (!sub) {
    const landing = getLanding(category)
    if (landing) return { mode: 'landing', category, subLabel: '', landing }
  }
  return { mode: 'list', category, subLabel: subLabelOf(category, sub) }
}
