// Sipariş durumlarının ekranda görünen adları ve rozet renkleri.
import type { OrderStatus } from '#types'

export const ORDER_STATUS: Record<OrderStatus, { label: string; variant: 'primary' | 'dark' | 'success' }> = {
  preparing: { label: 'Hazırlanıyor', variant: 'primary' },
  shipped: { label: 'Kargoda', variant: 'dark' },
  delivered: { label: 'Teslim Edildi', variant: 'success' },
  cancelled: { label: 'İptal Edildi', variant: 'dark' }
}

/** Sipariş takip çubuğundaki adımlar */
export const ORDER_STEPS: OrderStatus[] = ['preparing', 'shipped', 'delivered']
