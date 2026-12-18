// Kademeli kargo kuralı (sepet sayfasındaki çubukla aynı): 0-1.000 TL: 89,90 TL,
// 1.000-1.500 TL: 29,90 TL, 1.500 TL ve üzeri: bedava.
// Bu dosya hem Express API'de hem de Nuxt arayüzünde kullanılır (aynı kural iki yerde yazılmasın diye).
export interface ShippingTier {
  from: number
  fee: number
}

export const SHIPPING_TIERS: ShippingTier[] = [
  { from: 0, fee: 89.9 },
  { from: 1000, fee: 29.9 },
  { from: 1500, fee: 0 }
]

export const shippingFor = (amount: number): number =>
  [...SHIPPING_TIERS].reverse().find((t) => amount >= t.from)?.fee ?? 0
