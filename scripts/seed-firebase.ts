// Firebase'e test kullanıcısı + örnek adres, sipariş ve yorum yükler.
// Kullanım: .env dosyasını doldur (NUXT_PUBLIC_FIREBASE_* ve SEED_USER_EMAIL / SEED_USER_PASSWORD), sonra:
//   npm run seed:firebase
// Firebase konsolunda Authentication > Email/Password açık ve firestore.rules yüklenmiş olmalı.
// Betik kullanıcı olarak giriş yapıp kendi verisini yazar; yani güvenlik kurallarına uyar (yönetici anahtarı gerekmez).
import { initializeApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, doc, setDoc, collection, addDoc, getDocs, query, where } from 'firebase/firestore'
import type { Address, Order, Review, UserProfile } from '../types'

if (typeof process.loadEnvFile === 'function') {
  try { process.loadEnvFile('.env') } catch { /* .env yoksa ortam değişkenleri kullanılır */ }
}

const env = (key: string): string => {
  const value = process.env[key]
  if (!value) {
    console.error(`Eksik ayar: ${key}. .env.example dosyasını .env olarak kopyalayıp doldurun.`)
    process.exit(1)
  }
  return value
}

const app = initializeApp({
  apiKey: env('NUXT_PUBLIC_FIREBASE_API_KEY'),
  authDomain: env('NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: env('NUXT_PUBLIC_FIREBASE_PROJECT_ID'),
  appId: env('NUXT_PUBLIC_FIREBASE_APP_ID')
})
const auth = getAuth(app)
const db = getFirestore(app)
const email = env('SEED_USER_EMAIL')
const password = env('SEED_USER_PASSWORD')

async function signIn () {
  try {
    return (await createUserWithEmailAndPassword(auth, email, password)).user
  } catch (err) {
    if ((err as { code?: string }).code === 'auth/email-already-in-use') return (await signInWithEmailAndPassword(auth, email, password)).user
    throw err
  }
}

const user = await signIn()
const uid = user.uid
console.log(`Test kullanıcısı hazır: ${email} (uid: ${uid})`)

const profile: UserProfile = {
  uid, email, name: 'Test', surname: 'Kullanıcı', phone: '05551234567', birthDate: '', gender: '', marketing: false,
  createdAt: new Date().toISOString()
}
await setDoc(doc(db, 'users', uid), profile)

// Daha önce yüklendiyse tekrar ekleme
const existing = await getDocs(query(collection(db, 'orders'), where('uid', '==', uid)))
if (!existing.empty) {
  console.log('Örnek veriler zaten yüklü, çıkılıyor.')
  process.exit(0)
}

const addressInput: Omit<Address, 'id'> = {
  uid, title: 'Ev', name: 'Test', surname: 'Kullanıcı', phone: '05551234567',
  city: 'İstanbul', district: 'Kadıköy', line: 'Örnek Mah. Deneme Sk. No: 1 D: 2', postalCode: '34710', isDefault: true
}
const addressRef = await addDoc(collection(db, 'addresses'), addressInput)
const address: Address = { ...addressInput, id: addressRef.id }

const order: Omit<Order, 'id'> = {
  uid,
  number: 'DR100000001',
  createdAt: new Date().toISOString(),
  status: 'preparing',
  items: [{ productId: 20001, title: 'Portakal ve Ekmek Bıçağı', image: '', price: 250, qty: 1 }],
  address,
  shipping: { id: 'standard', title: 'Standart Teslimat', price: 89.9 },
  payment: { method: 'card', cardLast4: '4242' },
  subtotal: 250,
  discount: 0,
  shippingPrice: 89.9,
  total: 339.9
}
await addDoc(collection(db, 'orders'), order)

const review: Omit<Review, 'id'> = {
  productId: 20001, productTitle: 'Portakal ve Ekmek Bıçağı', uid, author: 'Test K.', rating: 5,
  title: 'Çok beğendim', text: 'Akıcı ve sürükleyici bir kitap, herkese tavsiye ederim.', createdAt: new Date().toISOString()
}
await addDoc(collection(db, 'reviews'), review)

console.log('Örnek adres, sipariş ve yorum yüklendi.')
process.exit(0)
