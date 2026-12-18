// Ortak biçimlendirme yardımcıları (tarayıcı ve sunucu).

/** 1234.5 -> "1.234,50 TL" (Türkçe para biçimi) */
export const formatPrice = (v: number | null | undefined): string =>
  Number(v ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'

/** "2026-12-18T10:00:00Z" -> "18 Aralık 2026" */
export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

/** İndirim yüzdesi: (300, 250) -> 17 */
export const discountPercent = (oldPrice: number | undefined, price: number): number =>
  oldPrice && oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0
