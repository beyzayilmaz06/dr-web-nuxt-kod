// İstemci eklentisi: Firebase eklentisinden SONRA çalışır (dependsOn) ve oturumu, sepeti, favorileri başlatır.
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

export default defineNuxtPlugin({
  name: 'stores',
  dependsOn: ['firebase'],
  setup () {
    useAuthStore().init()
    useCartStore().init()
    useFavoritesStore().init()
  }
})
