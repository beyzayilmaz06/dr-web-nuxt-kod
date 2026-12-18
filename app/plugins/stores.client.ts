// İstemci eklentisi: Firebase eklentisinden SONRA çalışır (dependsOn) ve oturumu, sepeti, favorileri başlatır.
// SSR ile gelen sayfalarda bu iş sayfa tarayıcıda "canlanana" (hydration) kadar bekletilir: sunucu HTML'i
// misafir olarak çizdi; kullanıcı bilgisi hydration'dan önce gelirse HTML ile uyuşmazlık (hydration mismatch) olur.
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

export default defineNuxtPlugin({
  name: 'stores',
  dependsOn: ['firebase'],
  setup (nuxtApp) {
    const start = () => {
      useAuthStore().init()
      useCartStore().init()
      useFavoritesStore().init()
    }
    // onNuxtReady: hydration bittikten sonra çalışır. CSR sayfalarda (sunucu HTML üretmedi) hemen başlar,
    // yoksa giriş kontrolü yapan middleware oturumu beklerken sayfa hiç açılmazdı.
    if (nuxtApp.isHydrating && nuxtApp.payload.serverRendered) onNuxtReady(start)
    else start()
  }
})
