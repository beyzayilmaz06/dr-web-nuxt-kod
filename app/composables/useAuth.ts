// Composable: Sayfaların giriş/çıkış işlemleri için kısa yol. Auth store'u + yönlendirme + bildirim.
// Giriş sayfası, kayıt sayfası, giriş penceresi ve hesap menüsü bunu kullanır.
import { ref, computed } from 'vue'
import type { LoginInput, RegisterInput } from '#types'
import { useAuthStore } from '~/stores/auth'
import { useToast } from './useToast'

export function useAuth () {
  const auth = useAuthStore()
  const toast = useToast()
  const pending = ref(false)
  const error = ref('')

  const run = async (fn: () => Promise<void>): Promise<boolean> => {
    pending.value = true
    error.value = ''
    try {
      await fn()
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Bir hata oluştu.'
      return false
    } finally {
      pending.value = false
    }
  }

  return {
    user: computed(() => auth.user),
    profile: computed(() => auth.profile),
    isLoggedIn: computed(() => auth.isLoggedIn),
    pending,
    error,
    login: (input: LoginInput) => run(async () => { await auth.login(input); toast.success(`Hoş geldin ${auth.firstName}!`) }),
    register: (input: RegisterInput) => run(async () => { await auth.register(input); toast.success('Üyeliğiniz oluşturuldu.') }),
    resetPassword: (email: string) => run(() => auth.resetPassword(email)),
    logout: async () => {
      await auth.logout()
      toast.info('Çıkış yapıldı.')
      await navigateTo('/')
    }
  }
}
