// Kademeli kargo kuralı (sepet sayfasındaki çubukla aynı): 0-1.000 TL: 89,90 TL,
// 1.000-1.500 TL: 29,90 TL, 1.500 TL ve üzeri: bedava. Sunucu ve tarayıcı aynı kuralı kullanır.
export const SHIPPING_TIERS = [
  { from: 0, fee: 89.9 },
  { from: 1000, fee: 29.9 },
  { from: 1500, fee: 0 }
]
export const shippingFor = (amount) => [...SHIPPING_TIERS].reverse().find((t) => amount >= t.from).fee
