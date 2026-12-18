// Site geneli uçlar:
//   GET /api/health            sunucu çalışıyor mu?
//   GET /api/site              header, menü, footer
//   GET /api/home              ana sayfa vitrinleri
//   GET /api/banners           ana sayfa slider görselleri
//   GET /api/pages/:slug       bilgi sayfası (Hakkımızda, İletişim ...)
//   GET /api/faq               sık sorulan sorular
//   GET /api/shipping-options  kargo seçenekleri (ödeme adımı 2)
import { Router } from 'express'
import type { ApiResponse, Banner, FaqGroup, HomeData, InfoPage, ShippingOption, SiteData } from '../../../types'
import { db } from '../db'
import { getHome, getInfoPage, getSite } from '../services/site'
import { notFound } from '../utils/http'

export const siteRouter = Router()

siteRouter.get('/health', (_req, res) => {
  res.json({ data: { ok: true, products: db.productsById.size, categories: db.categories.length, uptimeSeconds: Math.round(process.uptime()) } })
})

siteRouter.get('/site', (_req, res) => {
  const body: ApiResponse<SiteData> = { data: getSite() }
  res.json(body)
})

siteRouter.get('/home', (_req, res) => {
  const body: ApiResponse<HomeData> = { data: getHome() }
  res.json(body)
})

siteRouter.get('/banners', (_req, res) => {
  const body: ApiResponse<Banner[]> = { data: db.slides }
  res.json(body)
})

siteRouter.get('/pages/:slug', (req, res) => {
  const page = getInfoPage(req.params.slug)
  if (!page) throw notFound('Sayfa bulunamadı')
  const body: ApiResponse<InfoPage> = { data: page }
  res.json(body)
})

siteRouter.get('/faq', (_req, res) => {
  const body: ApiResponse<FaqGroup[]> = { data: db.faq }
  res.json(body)
})

siteRouter.get('/shipping-options', (_req, res) => {
  const body: ApiResponse<ShippingOption[]> = { data: db.shipping }
  res.json(body)
})
