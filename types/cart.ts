// Sepet, kargo ve sipariş tipleri.
import type { Product } from './product'
import type { Address } from './user'

/** Sepetteki bir satır */
export interface CartItem {
  product: Product
  qty: number
  /** Sepette işaretli mi (sadece işaretliler sipariş edilir) */
  selected: boolean
  /** Seçilen varyant (ör. "Ciltli") */
  variant?: string
}

/** Firestore'a yazılan kısa sepet satırı (ürünün tamamı değil, id ve adet) */
export interface StoredCartItem {
  productId: number
  qty: number
  selected: boolean
  variant?: string
}

/** Kargo seçenekleri (ödeme adımı 2) */
export interface ShippingOption {
  id: 'standard' | 'express' | 'store'
  title: string
  description: string
  price: number
  /** Bu tutarın üstünde ücretsiz */
  freeOver: number | null
  days: string
}

export type PaymentMethod = 'card' | 'transfer' | 'door'

/** Ödeme formundaki kart bilgileri (SAKLANMAZ, sadece doğrulanır) */
export interface CardForm {
  holder: string
  number: string
  expiry: string
  cvc: string
}

export type OrderStatus = 'preparing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  productId: number
  title: string
  image: string
  price: number
  qty: number
  variant?: string
}

/** Sipariş (Firestore "orders" koleksiyonu) */
export interface Order {
  id: string
  /** Siparişi veren kullanıcının uid'si (güvenlik kuralları bununla kontrol eder) */
  uid: string
  number: string
  createdAt: string
  status: OrderStatus
  items: OrderItem[]
  address: Address
  shipping: Pick<ShippingOption, 'id' | 'title' | 'price'>
  payment: { method: PaymentMethod; cardLast4?: string }
  subtotal: number
  discount: number
  shippingPrice: number
  total: number
}

/** Express /api/orders/quote: sunucunun kendi fiyatlarıyla hesapladığı tutar */
export interface OrderQuote {
  items: OrderItem[]
  subtotal: number
  listTotal: number
  discount: number
  shippingPrice: number
  total: number
}
