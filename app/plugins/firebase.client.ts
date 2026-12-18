// İstemci eklentisi (sadece tarayıcıda çalışır: dosya adındaki ".client").
// .env'de Firebase ayarları varsa Firebase'i başlatır, yoksa demo moduna (localStorage) geçer.
// Uygulamanın her yerinde useNuxtApp().$backend ile kullanılır (store'lar kullanır).
import { initializeApp, getApps } from 'firebase/app'
import { createFirebaseBackend } from '~/services/firebaseBackend'
import { createLocalBackend } from '~/services/localBackend'
import type { UserBackend } from '~/services/backend'

export default defineNuxtPlugin({
  name: 'firebase',
  setup () {
    const c = useRuntimeConfig().public
    let backend: UserBackend
    if (c.firebaseApiKey && c.firebaseProjectId) {
      const app = getApps()[0] ?? initializeApp({
        apiKey: c.firebaseApiKey,
        authDomain: c.firebaseAuthDomain,
        projectId: c.firebaseProjectId,
        storageBucket: c.firebaseStorageBucket,
        messagingSenderId: c.firebaseMessagingSenderId,
        appId: c.firebaseAppId
      })
      backend = createFirebaseBackend(app)
    } else {
      console.info('[firebase] .env içinde Firebase ayarı yok: demo modu (localStorage) kullanılıyor.')
      backend = createLocalBackend()
    }
    return { provide: { backend } }
  }
})
