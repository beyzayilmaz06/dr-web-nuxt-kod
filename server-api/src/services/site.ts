// Site geneli veriler: header, menü, footer, ana sayfa, bilgi sayfaları, SSS, kargo seçenekleri.
import type { HomeData, InfoPage, Product, SiteData } from '../../../types'
import { db } from '../db'
import { linkFor, categoryForTitle } from './links'

export function getSite (): SiteData {
  return {
    announcement: db.site.announcement,
    announcementBars: db.site.announcementBars,
    topLinks: db.site.topLinks.map((label) => ({ label, to: linkFor(label) })),
    categories: db.categories,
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

// Raflar gerçek sitedeki gibi 15 ürün: verideki listeye katalogdan uygun ürünler eklenir
const fill = (list: Product[], pool: Product[], n = 15): Product[] => {
  const ids = new Set(list.map((p) => p.id))
  return [...list, ...pool.filter((p) => !ids.has(p.id) && ids.add(p.id))].slice(0, n).map((p) => db.productsById.get(p.id) ?? p)
}
const hasTag = (p: Product, tag: string): boolean => p.tags.includes(tag)

export function getHome (): HomeData {
  const { catalog, homeProducts: hp } = db
  // "Vitrin" sekmesi gerçek sitedeki gibi karışık: diğer sekmelerden sırayla birer ürün
  const tabs = Object.entries(hp.showcase).filter(([k]) => k !== 'Vitrin').map(([, v]) => v)
  const mix: Product[] = []
  for (let i = 0; mix.length < 15 && i < 20; i++) {
    tabs.forEach((t) => {
      const p = t[i]
      if (p && mix.length < 15) mix.push(p)
    })
  }
  const byFav = [...catalog].sort((a, b) => b.favCount - a.favCount)
  return {
    slides: db.slides,
    deals: hp.deals,
    discover: db.discover,
    events: db.events,
    home: db.home,
    trendCovers: hp.trendCovers,
    showcaseTabs: hp.showcaseTabs,
    showcase: { ...hp.showcase, Vitrin: mix },
    lists: {
      forYou: fill(hp.forYou, byFav.filter((p) => p.format)),
      newest: fill(hp.newest, [...catalog].sort((a, b) => a.addedDays - b.addedDays)),
      perfumes: fill(hp.perfumes, catalog.filter((p) => hasTag(p, 'ev-ve-yasam/parfum'))),
      manga: fill(hp.manga, catalog.filter((p) => hasTag(p, 'kitap/manga') || hasTag(p, 'kitap/cizgi-roman'))),
      shelf: fill(hp.shelf, byFav.filter((p) => p.format && p.category === 'kitap'), 20),
      featured: fill(hp.featured, catalog.filter((p) => p.format).sort((a, b) => a.addedDays - b.addedDays)),
      toys: fill([], byFav.filter((p) => p.category === 'hobi-oyuncak' || p.tags.some((t) => t.startsWith('hobi-oyuncak')))),
      weeklyDeals: fill(hp.weeklyDeals, catalog.filter((p) => p.oldPrice && !p.format))
    },
    brandProducts: catalog
      .filter((p) => ['ev-ve-yasam/kucuk-ev-aletleri', 'ev-ve-yasam/tefal', 'elektronik/philips', 'ev-ve-yasam/utuler'].some((t) => hasTag(p, t)))
      .slice(0, 12)
  }
}

// Bilgi sayfalarındaki A-Z listeleri (Markalar, Yayınevleri, Yazarlar)
const uniq = (arr: string[]): string[] => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'))
const AZ_LISTS: Record<string, () => string[]> = {
  brands: () => uniq(db.catalog.filter((p) => !p.format && p.category !== 'muzik').map((p) => p.publisher)),
  publishers: () => uniq(db.catalog.filter((p) => p.format).map((p) => p.publisher)),
  authors: () => uniq(db.catalog.filter((p) => p.format).flatMap((p) => p.author.split(/,\s*/)))
}
const countOf = (n: string): number => db.catalog.filter((p) => p.publisher === n || p.author.split(/,\s*/).includes(n)).length

export function getInfoPage (slug: string): InfoPage | null {
  const page = db.pages[slug]
  if (!page || slug.startsWith('_')) return null
  const make = page.list ? AZ_LISTS[page.list] : undefined
  const names = make ? make() : []
  return {
    page,
    names: names.map((name) => ({ name, count: countOf(name) })),
    // Üstteki yuvarlak "öne çıkanlar": en çok ürünü olan 14 isim
    featured: names.filter((n) => !/^(kolektif|lego)$/i.test(n)).sort((a, b) => countOf(b) - countOf(a)).slice(0, 14)
  }
}

/** Önceden üretilecek (prerender) bilgi sayfalarının adresleri */
export const infoPageSlugs = (): string[] => Object.keys(db.pages).filter((k) => !k.startsWith('_'))
