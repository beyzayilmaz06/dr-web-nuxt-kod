// Router ayarı: sayfa değişince en üste kaydır, geri tuşunda eski yerine dön,
// adreste #bolum varsa header yüksekliği kadar boşluk bırakarak oraya kaydır.
export default {
  scrollBehavior: (to, from, saved) => saved || (to.hash ? { el: to.hash, top: 120 } : { top: 0 })
}
