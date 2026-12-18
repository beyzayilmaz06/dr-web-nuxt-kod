// Composable: Sepete ekleme / favori / hızlı bakış işlemleri için kısa yol.
// Ürün kartlarının emit ettiği olaylar sayfada bu fonksiyonlara bağlanır:
//   <ProductGrid @add-to-cart="addToCart" @toggle-favorite="toggleFavorite" @quick-view="quickView" />
import type { Product } from '#types'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'

export function useCart () {
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const ui = useUiStore()
  return {
    cart,
    favorites,
    addToCart: (p: Product, qty = 1, variant?: string) => cart.add(p, qty, variant),
    toggleFavorite: (p: Product) => favorites.toggle(p),
    isFavorite: (id: number) => favorites.has(id),
    quickView: (p: Product) => ui.openQuickView(p),
    openMiniCart: () => ui.openDrawer('miniCart')
  }
}
