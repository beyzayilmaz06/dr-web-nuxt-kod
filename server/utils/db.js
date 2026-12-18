// "Veritabanı" katmanı: JSON dosyaları sunucu açılırken BİR KEZ okunur ve RAM'de (bellekte) tutulur.
// API uçları (server/api/...) veriyi her seferinde diskten okumaz, buradaki hazır nesnelerden verir.
// Gerçek bir projede bu dosyanın yerine MongoDB / PostgreSQL gibi bir veritabanı bağlantısı olurdu.
import catalog from '../data/catalog.json'
import products from '../data/products.json'
import categories from '../data/categories.json'
import site from '../data/site.json'
import footer from '../data/footer.json'
import slides from '../data/slides.json'
import discover from '../data/discover.json'
import home from '../data/home.json'
import events from '../data/events.json'
import landing from '../data/landing.json'
import pages from '../data/pages.json'

// Ürünleri id ile hızlı bulmak için bir dizin (Map): catalog + ana sayfa listelerindeki ürünler
const productsById = new Map()
catalog.forEach((p) => productsById.set(String(p.id), p))
const walk = (x) => {
  if (Array.isArray(x)) x.forEach(walk)
  else if (x && typeof x === 'object') {
    if ('id' in x && 'price' in x) { if (!productsById.has(String(x.id))) productsById.set(String(x.id), x) }
    else Object.values(x).forEach(walk)
  }
}
walk(products)

// Siparişler de RAM'de tutulur (sunucu kapanınca silinir; okul ödevi örneği)
const orders = []

export const db = { catalog, products, categories, site, footer, slides, discover, home, events, landing, pages, productsById, orders }
