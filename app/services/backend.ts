// Kullanıcıya özel veri katmanının "sözleşmesi" (interface).
// İki uygulaması var:
//   firebaseBackend.ts -> Firebase Authentication + Cloud Firestore (asıl hedef)
//   localBackend.ts    -> .env'de Firebase ayarı yoksa tarayıcının localStorage'ı (demo modu)
// Store'lar sadece bu interface'i bilir; hangi uygulamanın çalıştığını plugins/firebase.client.ts seçer.
import type { Address, AddressInput, CartItem, Order, Product, ProfileUpdate, RegisterInput, Review, ReviewInput, UserProfile } from '#types'

/** Oturum açmış kullanıcının kimlik bilgisi */
export interface AuthUser {
  uid: string
  email: string
}

export interface UserBackend {
  mode: 'firebase' | 'local'

  // ---- Authentication ----
  /** Oturum değişince (giriş/çıkış/sayfa açılışı) çağrılır; aboneliği bitiren fonksiyon döner */
  onAuthChange (cb: (user: AuthUser | null) => void): () => void
  register (input: RegisterInput): Promise<AuthUser>
  login (email: string, password: string, remember: boolean): Promise<AuthUser>
  logout (): Promise<void>
  resetPassword (email: string): Promise<void>

  // ---- Firestore: users ----
  getProfile (uid: string): Promise<UserProfile | null>
  saveProfile (uid: string, data: UserProfile | ProfileUpdate): Promise<void>

  // ---- Firestore: carts ----
  getCart (uid: string): Promise<CartItem[]>
  saveCart (uid: string, items: CartItem[]): Promise<void>

  // ---- Firestore: favorites ----
  getFavorites (uid: string): Promise<Product[]>
  saveFavorites (uid: string, items: Product[]): Promise<void>

  // ---- Firestore: addresses ----
  listAddresses (uid: string): Promise<Address[]>
  saveAddress (uid: string, input: AddressInput, id?: string): Promise<Address>
  deleteAddress (uid: string, id: string): Promise<void>

  // ---- Firestore: orders ----
  listOrders (uid: string): Promise<Order[]>
  getOrder (uid: string, id: string): Promise<Order | null>
  createOrder (order: Omit<Order, 'id'>): Promise<Order>

  // ---- Firestore: reviews ----
  listReviewsByProduct (productId: number): Promise<Review[]>
  listReviewsByUser (uid: string): Promise<Review[]>
  addReview (uid: string, author: string, input: ReviewInput): Promise<Review>
  deleteReview (uid: string, id: string): Promise<void>
}

/** Kullanıcıya gösterilecek Türkçe hata mesajı taşıyan hata */
export class BackendError extends Error {
  constructor (public code: string, message: string) {
    super(message)
  }
}

/** Firebase hata kodlarını (auth/wrong-password ...) Türkçe mesaja çevirir */
export function authErrorMessage (code: string): string {
  const map: Record<string, string> = {
    'auth/email-already-in-use': 'Girdiğiniz e-posta adresi zaten kullanılıyor.',
    'auth/invalid-email': 'Geçerli bir e-posta adresi girin.',
    'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
    'auth/invalid-credential': 'E-posta adresi veya şifre hatalı.',
    'auth/wrong-password': 'E-posta adresi veya şifre hatalı.',
    'auth/user-not-found': 'E-posta adresi veya şifre hatalı.',
    'auth/too-many-requests': 'Çok fazla deneme yaptınız, lütfen biraz sonra tekrar deneyin.',
    'auth/network-request-failed': 'Bağlantı hatası. İnternet bağlantınızı kontrol edin.',
    'permission-denied': 'Bu işlem için yetkiniz yok.'
  }
  return map[code] ?? 'Bir hata oluştu, lütfen tekrar deneyin.'
}

/** Yeni kullanıcı profili (kayıt sırasında) */
export const newProfile = (uid: string, input: RegisterInput): UserProfile => ({
  uid,
  email: input.email.trim().toLowerCase(),
  name: input.name.trim(),
  surname: input.surname.trim(),
  phone: '',
  birthDate: '',
  gender: '',
  marketing: input.marketing,
  createdAt: new Date().toISOString()
})

export const byNewest = <T extends { createdAt: string }>(list: T[]): T[] => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
