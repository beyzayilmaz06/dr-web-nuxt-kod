// Route middleware: Giriş şart. Giriş yapılmamışsa giriş sayfasına yönlendirir,
// girişten sonra geri dönebilmek için gidilmek istenen adresi ?yonlendir= ile taşır.
// Kullanım: definePageMeta({ middleware: 'auth' })
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return // bu sayfalar CSR (ssr: false), kontrol tarayıcıda yapılır
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (!auth.isLoggedIn) return navigateTo({ path: '/login', query: { yonlendir: to.fullPath } })
})
