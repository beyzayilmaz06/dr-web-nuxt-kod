// AUTH STORE: Oturum ve kullanıcı profili.
// Firebase Authentication (ya da demo modunda localStorage) üzerinden çalışır: plugins/firebase.client.ts.
// init() tarayıcıda bir kez çağrılır (plugins/stores.client.ts); oturum bilgisi gelince "ready" olur.
// Route middleware'leri (auth, guest) waitUntilReady() ile oturumun belli olmasını bekler.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LoginInput, ProfileUpdate, RegisterInput, UserProfile } from '#types'
import type { AuthUser, UserBackend } from '~/services/backend'

export const useAuthStore = defineStore('auth', () => {
  const nuxtApp = useNuxtApp()
  const user = ref<AuthUser | null>(null)
  const profile = ref<UserProfile | null>(null)
  const ready = ref(false)
  let resolveReady: () => void = () => {}
  const readyPromise = new Promise<void>((r) => { resolveReady = r })

  const isLoggedIn = computed(() => !!user.value)
  const uid = computed(() => user.value?.uid ?? null)
  const firstName = computed(() => profile.value?.name ?? '')
  const fullName = computed(() => (profile.value ? `${profile.value.name} ${profile.value.surname}`.trim() : ''))
  const mode = computed(() => backend().mode)

  /** Kullanıcı verisi sadece tarayıcıda çalışır (eklenti .client) */
  function backend (): UserBackend {
    const b = nuxtApp.$backend as UserBackend | undefined
    if (!b) throw new Error('Kullanıcı işlemleri sadece tarayıcıda yapılabilir')
    return b
  }

  let started = false
  function init (): void {
    if (started || import.meta.server) return
    started = true
    backend().onAuthChange(async (u) => {
      user.value = u
      profile.value = u ? await backend().getProfile(u.uid) : null
      ready.value = true
      resolveReady()
    })
  }

  const waitUntilReady = (): Promise<void> => (import.meta.server ? Promise.resolve() : readyPromise)

  async function register (input: RegisterInput): Promise<void> {
    const u = await backend().register(input)
    user.value = u
    profile.value = await backend().getProfile(u.uid)
  }

  async function login ({ email, password, remember }: LoginInput): Promise<void> {
    const u = await backend().login(email, password, remember)
    user.value = u
    profile.value = await backend().getProfile(u.uid)
  }

  async function logout (): Promise<void> {
    await backend().logout()
    user.value = null
    profile.value = null
  }

  const resetPassword = (email: string): Promise<void> => backend().resetPassword(email)

  async function updateProfile (data: ProfileUpdate): Promise<void> {
    if (!user.value || !profile.value) return
    await backend().saveProfile(user.value.uid, data)
    profile.value = { ...profile.value, ...data }
  }

  return { user, profile, ready, isLoggedIn, uid, firstName, fullName, mode, backend, init, waitUntilReady, register, login, logout, resetPassword, updateProfile }
})
