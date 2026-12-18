// Ortak biçimlendirme yardımcıları (tarayıcı ve sunucu).
// 1234.5 -> "1.234,50 TL" (Türkçe para biçimi)
export const formatPrice = (v) => Number(v || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'
