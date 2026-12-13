import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem, Product } from '@/types'

interface CartState {
  items: CartItem[]
  vendorId: string | null
  vendorStoreName: string | null
  addItem: (product: Product, quantity: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getItemCount: () => number
  getSubtotal: () => number
  getDeliveryCharge: () => number
  getTotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      vendorId: null,
      vendorStoreName: null,

      addItem: (product: Product, quantity: number) => {
        const { items, vendorId } = get()
        // Clear cart if adding from different vendor
        if (vendorId && vendorId !== product.vendorId) {
          set({ items: [], vendorId: null, vendorStoreName: null })
        }
        const existing = get().items.find((i) => i.productId === product.id)
        const price = product.discountPrice ?? product.price
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.productId === product.id
                ? { ...i, quantity: i.quantity + quantity, subtotal: (i.quantity + quantity) * price }
                : i,
            ),
          })
        } else {
          const newItem: CartItem = {
            id: `cart-${product.id}`,
            productId: product.id,
            productName: product.name,
            productImageUrl: product.imageUrls?.[0],
            vendorId: product.vendorId,
            vendorStoreName: product.vendorStoreName,
            unit: product.unit,
            price: product.price,
            discountPrice: product.discountPrice,
            quantity,
            stockQuantity: product.stockQuantity,
            subtotal: quantity * price,
          }
          set({
            items: [...get().items, newItem],
            vendorId: product.vendorId,
            vendorStoreName: product.vendorStoreName,
          })
        }
      },

      removeItem: (productId: string) => {
        const newItems = get().items.filter((i) => i.productId !== productId)
        set({
          items: newItems,
          vendorId: newItems.length === 0 ? null : get().vendorId,
          vendorStoreName: newItems.length === 0 ? null : get().vendorStoreName,
        })
      },

      updateQuantity: (productId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        set({
          items: get().items.map((i) => {
            if (i.productId === productId) {
              const price = i.discountPrice ?? i.price
              return { ...i, quantity, subtotal: quantity * price }
            }
            return i
          }),
        })
      },

      clearCart: () => set({ items: [], vendorId: null, vendorStoreName: null }),

      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getSubtotal: () => get().items.reduce((sum, i) => sum + i.subtotal, 0),

      getDeliveryCharge: () => {
        const subtotal = get().getSubtotal()
        return subtotal > 500 ? 0 : subtotal > 0 ? 30 : 0
      },

      getTotal: () => get().getSubtotal() + get().getDeliveryCharge(),
    }),
    {
      name: 'gramconnect-cart',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
