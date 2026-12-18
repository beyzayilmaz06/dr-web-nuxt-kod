// Arayüz durumu tipleri (ui store: modal, çekmece, bildirim).
import type { Product } from './product'

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  type: ToastType
  message: string
  /** Sepete ekleme bildiriminde ürün görseli gösterilir */
  product?: Product
}

/** Aynı anda en fazla bir tane açık olabilen pencereler */
export type ModalName = 'login' | 'address' | 'quickView' | null

/** Yandan açılan çekmeceler */
export type DrawerName = 'miniCart' | 'mobileMenu' | 'mobileFilter' | null

/** Form doğrulama kuralı: hata varsa mesaj, yoksa true döner */
export type ValidationRule = (value: string) => true | string

/** Ödeme adımları */
export type CheckoutStep = 'address' | 'shipping' | 'payment'
