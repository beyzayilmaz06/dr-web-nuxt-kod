// Demo modu: .env'de Firebase ayarı yoksa aynı interface tarayıcının localStorage'ı ile çalışır.
// Böylece proje Firebase hesabı olmadan da "npm install && npm run dev" ile eksiksiz denenebilir.
// Şifreler düz metin saklanmaz: SHA-256 özeti tutulur. Hazır bir test kullanıcısı ve örnek sipariş vardır:
//   demo@ornek.com / Demo1234
import type { Address, CartItem, Order, Product, Review, UserProfile } from '#types'
import { BackendError, byNewest, newProfile } from './backend'
import type { AuthUser, UserBackend } from './backend'

interface LocalUser {
  uid: string
  email: string
  pass: string
}

const KEY = {
  users: 'dr-local-users',
  session: 'dr-local-session',
  profiles: 'dr-local-profiles',
  carts: 'dr-local-carts',
  favorites: 'dr-local-favorites',
  addresses: 'dr-local-addresses',
  orders: 'dr-local-orders',
  reviews: 'dr-local-reviews'
}

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown): void => localStorage.setItem(key, JSON.stringify(value))
const id = (): string => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

async function hash (text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Kayıt listesi (uid -> kayıt) okuma/yazma kısayolu */
const table = <T>(key: string) => ({
  all: (): Record<string, T> => read<Record<string, T>>(key, {}),
  get: (k: string): T | undefined => read<Record<string, T>>(key, {})[k],
  set: (k: string, v: T): void => { const t = read<Record<string, T>>(key, {}); t[k] = v; write(key, t) },
  remove: (k: string): void => { const t = read<Record<string, T>>(key, {}); delete t[k]; write(key, t) }
})

const profiles = table<UserProfile>(KEY.profiles)
const carts = table<CartItem[]>(KEY.carts)
const favorites = table<Product[]>(KEY.favorites)
const addresses = table<Address>(KEY.addresses)
const orders = table<Order>(KEY.orders)
const reviews = table<Review>(KEY.reviews)

const DEMO = { email: 'demo@ornek.com', password: 'Demo1234', uid: 'demo-user' }

/** İlk açılışta test kullanıcısı, adresi ve örnek bir sipariş oluşturulur */
async function seed (): Promise<void> {
  const users = read<LocalUser[]>(KEY.users, [])
  if (users.some((u) => u.uid === DEMO.uid)) return
  users.push({ uid: DEMO.uid, email: DEMO.email, pass: await hash(DEMO.password) })
  write(KEY.users, users)
  profiles.set(DEMO.uid, { ...newProfile(DEMO.uid, { name: 'Demo', surname: 'Kullanıcı', email: DEMO.email, password: '', marketing: false }), phone: '05551234567' })
  const address: Address = {
    id: 'demo-adres', uid: DEMO.uid, title: 'Ev', name: 'Demo', surname: 'Kullanıcı', phone: '05551234567',
    city: 'İstanbul', district: 'Kadıköy', line: 'Örnek Mah. Deneme Sk. No: 1 D: 2', postalCode: '34710', isDefault: true
  }
  addresses.set(address.id, address)
  orders.set('demo-siparis', {
    id: 'demo-siparis', uid: DEMO.uid, number: 'DR100000001', createdAt: '2026-12-01T10:30:00.000Z', status: 'delivered',
    items: [{ productId: 20001, title: 'Portakal ve Ekmek Bıçağı', image: '', price: 250, qty: 1 }],
    address, shipping: { id: 'standard', title: 'Standart Teslimat', price: 89.9 }, payment: { method: 'card', cardLast4: '4242' },
    subtotal: 250, discount: 0, shippingPrice: 89.9, total: 339.9
  })
}

export function createLocalBackend (): UserBackend {
  const listeners = new Set<(u: AuthUser | null) => void>()
  const seeded = seed()

  const current = (): AuthUser | null => {
    const uid = localStorage.getItem(KEY.session) ?? sessionStorage.getItem(KEY.session)
    const u = read<LocalUser[]>(KEY.users, []).find((x) => x.uid === uid)
    return u ? { uid: u.uid, email: u.email } : null
  }
  const notify = () => { const u = current(); listeners.forEach((cb) => cb(u)) }
  const startSession = (uid: string, remember: boolean) => {
    ;(remember ? localStorage : sessionStorage).setItem(KEY.session, uid)
    notify()
  }
  const owned = <T extends { uid?: string }>(list: Record<string, T>, uid: string): T[] => Object.values(list).filter((x) => x.uid === uid)

  return {
    mode: 'local',

    onAuthChange (cb) {
      listeners.add(cb)
      void seeded.then(() => cb(current()))
      return () => listeners.delete(cb)
    },

    async register (input) {
      await seeded
      const email = input.email.trim().toLowerCase()
      const users = read<LocalUser[]>(KEY.users, [])
      if (users.some((u) => u.email === email)) throw new BackendError('auth/email-already-in-use', 'Girdiğiniz e-posta adresi zaten kullanılıyor.')
      const user: LocalUser = { uid: id(), email, pass: await hash(input.password) }
      write(KEY.users, [...users, user])
      profiles.set(user.uid, newProfile(user.uid, input))
      startSession(user.uid, true)
      return { uid: user.uid, email }
    },

    async login (email, password, remember) {
      await seeded
      const mail = email.trim().toLowerCase()
      const u = read<LocalUser[]>(KEY.users, []).find((x) => x.email === mail)
      if (!u || u.pass !== (await hash(password))) throw new BackendError('auth/invalid-credential', 'E-posta adresi veya şifre hatalı.')
      startSession(u.uid, remember)
      return { uid: u.uid, email: u.email }
    },

    async logout () {
      localStorage.removeItem(KEY.session)
      sessionStorage.removeItem(KEY.session)
      notify()
    },

    // Demo modunda e-posta gönderilmez; sayfa yine "bağlantı gönderildi" der (Firebase'deki gibi, hesap var mı yok mu söylenmez)
    async resetPassword () {},

    getProfile: async (uid) => profiles.get(uid) ?? null,
    saveProfile: async (uid, data) => { const old = profiles.get(uid); if (old) profiles.set(uid, { ...old, ...data }) },

    getCart: async (uid) => carts.get(uid) ?? [],
    saveCart: async (uid, items) => carts.set(uid, items),

    getFavorites: async (uid) => favorites.get(uid) ?? [],
    saveFavorites: async (uid, items) => favorites.set(uid, items),

    listAddresses: async (uid) => owned(addresses.all(), uid),
    async saveAddress (uid, input, existingId) {
      if (input.isDefault) owned(addresses.all(), uid).forEach((a) => { if (a.id !== existingId) addresses.set(a.id, { ...a, isDefault: false }) })
      const address: Address = { ...input, uid, id: existingId ?? id() }
      addresses.set(address.id, address)
      return address
    },
    deleteAddress: async (_uid, addressId) => addresses.remove(addressId),

    listOrders: async (uid) => byNewest(owned(orders.all(), uid)),
    getOrder: async (uid, orderId) => { const o = orders.get(orderId); return o && o.uid === uid ? o : null },
    async createOrder (order) {
      const saved: Order = { ...order, id: id() }
      orders.set(saved.id, saved)
      return saved
    },

    listReviewsByProduct: async (productId) => byNewest(Object.values(reviews.all()).filter((r) => r.productId === productId)),
    listReviewsByUser: async (uid) => byNewest(owned(reviews.all(), uid)),
    async addReview (uid, author, input) {
      const review: Review = { ...input, id: id(), uid, author, createdAt: new Date().toISOString() }
      reviews.set(review.id, review)
      return review
    },
    async deleteReview (uid, reviewId) {
      if (reviews.get(reviewId)?.uid !== uid) throw new BackendError('permission-denied', 'Bu işlem için yetkiniz yok.')
      reviews.remove(reviewId)
    }
  }
}
