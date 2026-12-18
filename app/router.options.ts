// Router ayarı (Nuxt bunu vue-router'a verir):
//  - başka sayfaya geçince en üste kaydır, geri tuşunda eski yerine dön
//  - adreste #bolum varsa header yüksekliği kadar boşluk bırakarak oraya kaydır
//  - aynı sayfada sadece filtre/sıralama (query) değişirse kaydırma yapma
import type { RouterConfig } from '@nuxt/schema'

export default <RouterConfig>{
  scrollBehavior (to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 120 }
    if (to.path === from.path) return false
    return { top: 0 }
  }
}
