// USER STORE: SADECE TARAYICIDA çalışan sahte üyelik (okul ödevi).
// Üyeler localStorage'da tutulur, şifre düz metin değil SHA-256 özeti olarak saklanır.
// Hiçbir bilgi dışarıya (gerçek D&R sitesine) gönderilmez.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const USERS = 'dr-users'
const SESSION = 'dr-session'
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const hash = async (text) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Gerçek sitedeki kural: en az 6 karakter, 1 harf, 1 rakam
export const passwordRules = (p) => ({ length: p.length >= 6, letter: /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(p), digit: /\d/.test(p) })
export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)

export const useUserStore = defineStore('user', () => {
  const users = ref([]) // kayıtlı üyeler (bu tarayıcıda)
  const email = ref(null) // oturum açan üyenin e-postası

  const user = computed(() => users.value.find((u) => u.email === email.value) || null)
  const isLoggedIn = computed(() => !!user.value)
  const firstName = computed(() => user.value?.name || '')

  const saveUsers = () => localStorage.setItem(USERS, JSON.stringify(users.value))
  // Tarayıcıda açılınca (layout onMounted) kayıtları ve oturumu oku
  function restore () {
    users.value = read(USERS, [])
    email.value = localStorage.getItem(SESSION) || sessionStorage.getItem(SESSION)
  }

  async function register ({ name, surname, email: mail, password, marketing }) {
    mail = mail.trim().toLowerCase()
    if (users.value.some((u) => u.email.toLowerCase() === mail)) {
      throw Object.assign(new Error('Girdiğiniz e-posta adresi zaten kullanılıyor.'), { code: 'EXISTS' })
    }
    users.value.push({ name: name.trim(), surname: surname.trim(), email: mail, marketing, pass: await hash(password), createdAt: new Date().toISOString(), orders: [] })
    saveUsers()
    startSession(mail, true)
  }
  async function login (mail, password, remember) {
    mail = mail.trim().toLowerCase()
    const u = users.value.find((x) => x.email === mail)
    if (!u || u.pass !== (await hash(password))) throw new Error('E-posta adresi veya şifre hatalı.')
    startSession(mail, remember)
  }
  function startSession (mail, remember) {
    // "Beni Hatırla" seçiliyse tarayıcı kapansa da açık kalır (localStorage), değilse sekme kapanınca biter
    ;(remember ? localStorage : sessionStorage).setItem(SESSION, mail)
    email.value = mail
  }
  function logout () {
    localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION)
    email.value = null
  }
  function addOrder (order) {
    if (!user.value) return
    user.value.orders = [order, ...(user.value.orders || [])]
    saveUsers()
  }

  return { users, email, user, isLoggedIn, firstName, restore, register, login, logout, addOrder }
})
