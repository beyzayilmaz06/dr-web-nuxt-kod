// ACCOUNT STORE: Hesap sayfalarının verisi: adresler, siparişler, yorumlar (Firestore koleksiyonları).
// placeOrder(): ödeme adımının sonunda tutarı Express'e hesaplatır, siparişi Firestore "orders"a yazar,
// sepetten sipariş edilen ürünleri çıkarır (cart store'u kullanır).
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Address, AddressInput, Order, PaymentMethod, Review, ReviewInput, ShippingOption } from '#types'
import { useAuthStore } from './auth'
import { useCartStore } from './cart'

export const useAccountStore = defineStore('account', () => {
  const auth = useAuthStore()
  const addresses = ref<Address[]>([])
  const orders = ref<Order[]>([])
  const reviews = ref<Review[]>([])

  const requireUid = (): string => {
    if (!auth.uid) throw new Error('Bu işlem için giriş yapmalısınız')
    return auth.uid
  }

  async function loadAddresses (): Promise<Address[]> {
    addresses.value = await auth.backend().listAddresses(requireUid())
    return addresses.value
  }
  async function saveAddress (input: AddressInput, id?: string): Promise<Address> {
    const saved = await auth.backend().saveAddress(requireUid(), input, id)
    await loadAddresses()
    return saved
  }
  async function deleteAddress (id: string): Promise<void> {
    await auth.backend().deleteAddress(requireUid(), id)
    addresses.value = addresses.value.filter((a) => a.id !== id)
  }

  async function loadOrders (): Promise<Order[]> {
    orders.value = await auth.backend().listOrders(requireUid())
    return orders.value
  }
  const getOrder = (id: string): Promise<Order | null> => auth.backend().getOrder(requireUid(), id)

  /** Siparişi tamamla: 1) Express tutarı hesaplar 2) Firestore'a yazılır 3) sepetten çıkar */
  async function placeOrder (address: Address, shipping: ShippingOption, payment: { method: PaymentMethod; cardLast4?: string }): Promise<Order> {
    const uid = requireUid()
    const cart = useCartStore()
    const quote = await cart.quote(shipping.id)
    const order: Omit<Order, 'id'> = {
      uid,
      number: 'DR' + Date.now().toString().slice(-9),
      createdAt: new Date().toISOString(),
      status: 'preparing',
      items: quote.items,
      address,
      shipping: { id: shipping.id, title: shipping.title, price: quote.shippingPrice },
      payment: payment.cardLast4 ? payment : { method: payment.method },
      subtotal: quote.subtotal,
      discount: quote.discount,
      shippingPrice: quote.shippingPrice,
      total: quote.total
    }
    const saved = await auth.backend().createOrder(order)
    orders.value = [saved, ...orders.value]
    cart.removeSelected()
    return saved
  }

  async function loadMyReviews (): Promise<Review[]> {
    reviews.value = await auth.backend().listReviewsByUser(requireUid())
    return reviews.value
  }
  async function addReview (input: ReviewInput): Promise<Review> {
    const author = auth.profile ? `${auth.profile.name} ${auth.profile.surname.charAt(0)}.` : 'Üye'
    const review = await auth.backend().addReview(requireUid(), author, input)
    reviews.value = [review, ...reviews.value]
    return review
  }
  async function deleteReview (id: string): Promise<void> {
    await auth.backend().deleteReview(requireUid(), id)
    reviews.value = reviews.value.filter((r) => r.id !== id)
  }
  /** Ürün sayfasında üyelerin yazdığı yorumlar (Firestore) */
  const productReviews = (productId: number): Promise<Review[]> => auth.backend().listReviewsByProduct(productId)

  return { addresses, orders, reviews, loadAddresses, saveAddress, deleteAddress, loadOrders, getOrder, placeOrder, loadMyReviews, addReview, deleteReview, productReviews }
})
