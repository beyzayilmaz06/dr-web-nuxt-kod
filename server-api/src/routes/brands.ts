// Marka ve kampanya uçları:
//   GET /api/brands                    markalar ve yayınevleri (?type=brand|publisher)
//   GET /api/brands/:slug              tek marka
//   GET /api/brands/:slug/products     markanın ürünleri: FİLTRE + SIRALAMA + SAYFALAMA
//   GET /api/campaigns                 güncel kampanyalar
//   GET /api/campaigns/:slug           tek kampanya
//   GET /api/campaigns/:slug/products  kampanya ürünleri: FİLTRE + SIRALAMA + SAYFALAMA
import { Router } from 'express'
import type { ApiResponse, Brand, Campaign, Paginated, Product } from '../../../types'
import { getBrand, getCampaign, listBrands, listCampaigns } from '../services/brands'
import { listProducts } from '../services/products'
import { notFound, qString } from '../utils/http'
import { parseProductQuery } from '../utils/query'

export const brandsRouter = Router()

brandsRouter.get('/brands', (req, res) => {
  const type = qString(req.query.type)
  const body: ApiResponse<Brand[]> = { data: listBrands(type === 'brand' || type === 'publisher' ? type : undefined) }
  res.json(body)
})

brandsRouter.get('/brands/:slug', (req, res) => {
  const brand = getBrand(req.params.slug)
  if (!brand) throw notFound('Marka bulunamadı')
  const body: ApiResponse<Brand> = { data: brand }
  res.json(body)
})

brandsRouter.get('/brands/:slug/products', (req, res) => {
  if (!getBrand(req.params.slug)) throw notFound('Marka bulunamadı')
  const { items, meta } = listProducts({ ...parseProductQuery(req), brand: req.params.slug, category: '', q: '' })
  const body: Paginated<Product> = { data: items, meta }
  res.json(body)
})

brandsRouter.get('/campaigns', (_req, res) => {
  const body: ApiResponse<Campaign[]> = { data: listCampaigns() }
  res.json(body)
})

brandsRouter.get('/campaigns/:slug', (req, res) => {
  const campaign = getCampaign(req.params.slug)
  if (!campaign) throw notFound('Kampanya bulunamadı')
  const body: ApiResponse<Campaign> = { data: campaign }
  res.json(body)
})

brandsRouter.get('/campaigns/:slug/products', (req, res) => {
  if (!getCampaign(req.params.slug)) throw notFound('Kampanya bulunamadı')
  const { items, meta } = listProducts({ ...parseProductQuery(req), campaign: req.params.slug, category: '', q: '' })
  const body: Paginated<Product> = { data: items, meta }
  res.json(body)
})
