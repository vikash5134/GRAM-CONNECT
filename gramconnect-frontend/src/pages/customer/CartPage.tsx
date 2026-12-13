import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, Store } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { Button } from '@/components/ui/button'
import { formatCurrency, PRODUCT_UNITS } from '@/lib/utils'

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, getDeliveryCharge, getTotal, vendorStoreName, clearCart } = useCartStore()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-24 h-24 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="h-10 w-10 text-sage-400" />
          </div>
          <h2 className="text-xl font-bold text-earth-800 mb-2">Your cart is empty</h2>
          <p className="text-muted text-sm mb-6">Add items from the marketplace to get started.</p>
          <Link to="/marketplace">
            <Button>Explore Marketplace</Button>
          </Link>
        </div>
      </div>
    )
  }

  const subtotal = getSubtotal()
  const deliveryCharge = getDeliveryCharge()
  const total = getTotal()

  return (
    <div className="min-h-screen bg-ivory-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-earth-800">Shopping Cart</h1>
          <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">
            Clear cart
          </button>
        </div>

        {vendorStoreName && (
          <div className="flex items-center gap-2 mb-4 p-3 bg-forest-50 rounded-xl border border-forest-100">
            <Store className="h-4 w-4 text-forest-600" />
            <span className="text-sm text-forest-700">Items from <strong>{vendorStoreName}</strong></span>
            <span className="text-xs text-muted ml-auto">Only one vendor per order</span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-ivory-200 p-4 flex gap-4">
                {item.productImageUrl ? (
                  <img
                    src={item.productImageUrl}
                    alt={item.productName}
                    className="w-20 h-20 rounded-xl object-cover bg-ivory-100 flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/80x80/F8F4E9/245C45?text=${item.productName[0]}` }}
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-sage-100 flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="h-6 w-6 text-sage-400" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-earth-800 text-sm">{item.productName}</h3>
                  <p className="text-xs text-muted mt-0.5">per {PRODUCT_UNITS[item.unit]?.toLowerCase()}</p>
                  <div className="flex items-center justify-between mt-3">
                    {/* Quantity controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-ivory-100 hover:bg-ivory-200 flex items-center justify-center transition-colors"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => {
                          if (item.quantity < item.stockQuantity) {
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                        }}
                        disabled={item.quantity >= item.stockQuantity}
                        className="w-8 h-8 rounded-lg bg-ivory-100 hover:bg-ivory-200 flex items-center justify-center transition-colors disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-earth-800">{formatCurrency(item.subtotal)}</p>
                      <p className="text-xs text-muted">{formatCurrency(item.discountPrice ?? item.price)} each</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => removeItem(item.productId)}
                  className="p-1.5 hover:bg-red-50 rounded-lg text-muted hover:text-red-500 transition-colors h-fit"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div>
            <div className="bg-white rounded-2xl border border-ivory-200 p-5 sticky top-24">
              <h3 className="font-semibold text-earth-800 mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-earth-700">
                  <span>Subtotal ({items.length} items)</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-earth-700">
                  <span>Delivery charge</span>
                  <span className={deliveryCharge === 0 ? 'text-forest-600 font-medium' : ''}>
                    {deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}
                  </span>
                </div>
                {deliveryCharge === 0 && subtotal > 0 && (
                  <p className="text-xs text-forest-600 bg-forest-50 rounded-lg px-3 py-1.5">
                    Free delivery on orders above ₹500
                  </p>
                )}
                {deliveryCharge > 0 && (
                  <p className="text-xs text-muted">
                    Add {formatCurrency(500 - subtotal)} more for free delivery
                  </p>
                )}
                <hr className="border-ivory-200" />
                <div className="flex justify-between font-bold text-earth-800 text-base">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <Button
                className="w-full mt-5"
                size="lg"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4 ml-2" />
              </Button>

              <Link to="/marketplace" className="block text-center mt-3 text-sm text-forest-600 hover:underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
