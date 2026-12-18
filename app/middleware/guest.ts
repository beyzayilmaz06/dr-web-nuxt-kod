// Route middleware: Sadece misafirler. Giriş yapmış kullanıcı giriş/kayıt sayfasına giderse Hesabım'a yönlendirilir.
// Kullanım: definePageMeta({ middleware: 'guest' })
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (auth.isLoggedIn) {
    const back = typeof to.query.yonlendir === 'string' && to.query.yonlendir.startsWith('/') ? to.query.yonlendir : '/hesabim'
    return navigateTo(back)
  }
})
