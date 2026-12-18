// Express sorgu parametrelerini tipli ProductQuery nesnesine çevirir (girdi kontrolü burada yapılır).
import type { Request } from 'express'
import type { ProductQuery, SortKey } from '../../../types'
import { qBool, qInt, qList, qNumberList, qNumberOrNull, qString } from './http'

const SORTS: SortKey[] = ['popular', 'recommended', 'newest', 'price-asc', 'price-desc', 'reviews']

export function parseProductQuery (req: Request): ProductQuery {
  const q = req.query
  const sort = qString(q.sort) as SortKey
  return {
    category: qString(q.category, 60),
    sub: qString(q.sub, 80),
    q: qString(q.q),
    kat: qString(q.kat, 60),
    brand: qString(q.brand, 80),
    discounted: qBool(q.discounted),
    sort: SORTS.includes(sort) ? sort : 'popular',
    page: qInt(q.page, 1, 1, 1000),
    limit: qInt(q.limit, 24, 1, 100),
    publishers: qList(q.publishers),
    authors: qList(q.authors),
    formats: qList(q.formats),
    langs: qList(q.langs),
    years: qNumberList(q.years),
    colors: qList(q.colors),
    ratings: qNumberList(q.ratings),
    added: qInt(q.added, 0, 0, 3650),
    minPrice: qNumberOrNull(q.minPrice),
    maxPrice: qNumberOrNull(q.maxPrice),
    priceRange: /^\d*-\d*$/.test(qString(q.priceRange)) ? qString(q.priceRange) : '',
    preOrder: qBool(q.preOrder),
    loan: qBool(q.loan),
    freeShipping: qBool(q.freeShipping),
    priceDrop: qBool(q.priceDrop),
    preRead: qBool(q.preRead),
    showSoldOut: qBool(q.showSoldOut)
  }
}
