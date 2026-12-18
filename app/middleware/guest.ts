// Route middleware: Sadece misafirler. Giriş yapmış kullanıcı giriş/kayıt sayfasına giderse Hesabım'a yönlendirilir.
// Kullanım: definePageMeta({ middleware: 'guest' })
import { useAuthStore } from '~/stores/auth'
import { safeRedirect } from '~/utils/errors'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (auth.isLoggedIn) {
    return navigateTo(safeRedirect(to.query.yonlendir))
  }
})
