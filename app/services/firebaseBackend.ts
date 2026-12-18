// Firebase uygulaması: Authentication (e-posta/şifre) + Cloud Firestore.
// Koleksiyonlar: users/{uid}, carts/{uid}, favorites/{uid}, addresses, orders, reviews
// Güvenlik kuralları: firestore.rules (kullanıcı sadece kendi verisini okuyup yazabilir).
import type { FirebaseApp } from 'firebase/app'
import {
  browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword, getAuth,
  onAuthStateChanged, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signOut
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, getFirestore, query, setDoc, updateDoc, where
} from 'firebase/firestore'
import type { Address, CartItem, Order, Product, Review, UserProfile } from '#types'
import { BackendError, authErrorMessage, byNewest, newProfile } from './backend'
import type { AuthUser, UserBackend } from './backend'

const toAuthUser = (u: User): AuthUser => ({ uid: u.uid, email: u.email ?? '' })

// Firebase hatalarını Türkçe mesajlı BackendError'a çevir
async function wrap<T> (fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : 'unknown'
    throw new BackendError(code, authErrorMessage(code))
  }
}

export function createFirebaseBackend (app: FirebaseApp): UserBackend {
  const auth = getAuth(app)
  const db = getFirestore(app)

  return {
    mode: 'firebase',

    onAuthChange: (cb) => onAuthStateChanged(auth, (u) => cb(u ? toAuthUser(u) : null)),

    register: (input) => wrap(async () => {
      const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password)
      await setDoc(doc(db, 'users', cred.user.uid), newProfile(cred.user.uid, input))
      return toAuthUser(cred.user)
    }),

    login: (email, password, remember) => wrap(async () => {
      // "Beni Hatırla": tarayıcı kapansa da oturum açık kalsın mı?
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
      return toAuthUser(cred.user)
    }),

    logout: () => wrap(() => signOut(auth)),

    resetPassword: (email) => wrap(() => sendPasswordResetEmail(auth, email.trim())),

    getProfile: (uid) => wrap(async () => {
      const snap = await getDoc(doc(db, 'users', uid))
      return snap.exists() ? (snap.data() as UserProfile) : null
    }),

    saveProfile: (uid, data) => wrap(() => setDoc(doc(db, 'users', uid), data, { merge: true })),

    getCart: (uid) => wrap(async () => {
      const snap = await getDoc(doc(db, 'carts', uid))
      return snap.exists() ? ((snap.data().items ?? []) as CartItem[]) : []
    }),

    saveCart: (uid, items) => wrap(() => setDoc(doc(db, 'carts', uid), { uid, items, updatedAt: new Date().toISOString() })),

    getFavorites: (uid) => wrap(async () => {
      const snap = await getDoc(doc(db, 'favorites', uid))
      return snap.exists() ? ((snap.data().items ?? []) as Product[]) : []
    }),

    saveFavorites: (uid, items) => wrap(() => setDoc(doc(db, 'favorites', uid), { uid, items, updatedAt: new Date().toISOString() })),

    listAddresses: (uid) => wrap(async () => {
      const snap = await getDocs(query(collection(db, 'addresses'), where('uid', '==', uid)))
      return snap.docs.map((d) => ({ ...(d.data() as Omit<Address, 'id'>), id: d.id }))
    }),

    saveAddress: (uid, input, id) => wrap(async () => {
      // Varsayılan adres tek olur: yenisi varsayılansa diğerlerinin işareti kalkar
      if (input.isDefault) {
        const others = await getDocs(query(collection(db, 'addresses'), where('uid', '==', uid), where('isDefault', '==', true)))
        await Promise.all(others.docs.filter((d) => d.id !== id).map((d) => updateDoc(d.ref, { isDefault: false })))
      }
      if (id) {
        await setDoc(doc(db, 'addresses', id), { ...input, uid })
        return { ...input, uid, id }
      }
      const ref = await addDoc(collection(db, 'addresses'), { ...input, uid })
      return { ...input, uid, id: ref.id }
    }),

    deleteAddress: (_uid, id) => wrap(() => deleteDoc(doc(db, 'addresses', id))),

    listOrders: (uid) => wrap(async () => {
      const snap = await getDocs(query(collection(db, 'orders'), where('uid', '==', uid)))
      return byNewest(snap.docs.map((d) => ({ ...(d.data() as Omit<Order, 'id'>), id: d.id })))
    }),

    getOrder: (_uid, id) => wrap(async () => {
      const snap = await getDoc(doc(db, 'orders', id))
      return snap.exists() ? { ...(snap.data() as Omit<Order, 'id'>), id: snap.id } : null
    }),

    createOrder: (order) => wrap(async () => {
      const ref = await addDoc(collection(db, 'orders'), order)
      return { ...order, id: ref.id }
    }),

    listReviewsByProduct: (productId) => wrap(async () => {
      const snap = await getDocs(query(collection(db, 'reviews'), where('productId', '==', productId)))
      return byNewest(snap.docs.map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id })))
    }),

    listReviewsByUser: (uid) => wrap(async () => {
      const snap = await getDocs(query(collection(db, 'reviews'), where('uid', '==', uid)))
      return byNewest(snap.docs.map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id })))
    }),

    addReview: (uid, author, input) => wrap(async () => {
      const review: Omit<Review, 'id'> = { ...input, uid, author, createdAt: new Date().toISOString() }
      const ref = await addDoc(collection(db, 'reviews'), review)
      return { ...review, id: ref.id }
    }),

    deleteReview: (_uid, id) => wrap(() => deleteDoc(doc(db, 'reviews', id)))
  }
}
