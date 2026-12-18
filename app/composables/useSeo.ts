// Composable: Herkese açık sayfaların başlık, açıklama ve Open Graph etiketleri (useSeoMeta'yı sarar).
// Değerler fonksiyon olarak verilir; veri (ürün adı vb.) gelince etiketler kendiliğinden güncellenir.
export function useSeo (meta: { title: () => string; description: () => string; image?: () => string | undefined }) {
  const title = () => `${meta.title()} | D&R Klon`
  useSeoMeta({
    title,
    description: meta.description,
    ogTitle: title,
    ogDescription: meta.description,
    ogType: 'website',
    ogSiteName: 'D&R Klon (ders projesi)',
    ogLocale: 'tr_TR',
    ogImage: () => meta.image?.() || undefined,
    twitterCard: 'summary'
  })
}
