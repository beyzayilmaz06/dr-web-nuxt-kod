// Marka / yayınevi ve kampanya verileri.
import type { Brand, Campaign } from '../../../types'
import { db } from '../db'
import { campaignPool } from './products'

export function listBrands (type?: Brand['type']): Brand[] {
  return db.brands
    .filter((b) => !type || b.type === type)
    .map((b) => ({ ...b, productCount: db.catalog.filter((p) => p.brandSlug === b.slug).length }))
}

export const getBrand = (slug: string): Brand | null => listBrands().find((b) => b.slug === slug) ?? null

export function listCampaigns (): (Campaign & { productCount: number })[] {
  return db.campaigns.map((c) => ({ ...c, to: `/kampanya/${c.slug}`, productCount: campaignPool(c.slug)?.length ?? 0 }))
}

export const getCampaign = (slug: string): (Campaign & { productCount: number }) | null =>
  listCampaigns().find((c) => c.slug === slug) ?? null
