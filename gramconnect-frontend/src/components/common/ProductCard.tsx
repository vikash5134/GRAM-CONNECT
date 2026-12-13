import { Link } from 'react-router-dom'
import { ShoppingCart, Star, MapPin, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/hooks/useToast'
import { formatCurrency, PRODUCT_UNITS } from '@/lib/utils'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore()
  const { isAuthenticated, user } = useAuthStore()

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast({ title: 'Login required', description: 'Please login to add items to cart.', variant: 'warning' })
      return
    }
    if (user?.role !== 'CUSTOMER') {
      toast({ title: 'Customers only', description: 'Only customers can add items to cart.', variant: 'warning' })
      return
    }
    if (product.stockQuantity <= 0) {
      toast({ title: 'Out of stock', description: 'This product is currently unavailable.', variant: 'destructive' })
      return
    }
    addItem(product, 1)
    toast({ title: 'Added to cart', description: `${product.name} added.`, variant: 'success' })
  }

  const hasDiscount = product.discountPrice && product.discountPrice < product.price
  const displayPrice = product.discountPrice ?? product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0

  return (
    <Link to={`/product/${product.id}`} className="block group">
      <div className="bg-white rounded-2xl shadow-card border border-ivory-200 overflow-hidden hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 h-full flex flex-col">
        {/* Image */}
        <div className="relative overflow-hidden bg-ivory-100 aspect-[4/3]">
          {product.imageUrls && product.imageUrls.length > 0 ? (
            <img
              src={product.imageUrls[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://placehold.co/400x300/F8F4E9/245C45?text=${encodeURIComponent(product.name)}`
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-12 w-12 text-sage-300" />
            </div>
          )}
          {hasDiscount && (
            <div className="absolute top-2 left-2">
              <Badge variant="terracotta" className="font-semibold">{discountPercent}% off</Badge>
            </div>
          )}
          {product.stockQuantity <= product.lowStockThreshold && product.stockQuantity > 0 && (
            <div className="absolute top-2 right-2">
              <Badge variant="warning">Low Stock</Badge>
            </div>
          )}
          {product.stockQuantity <= 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Badge variant="error" className="text-sm px-3 py-1">Out of Stock</Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-sm font-semibold text-earth-800 line-clamp-2 leading-snug">
                {product.name}
              </h3>
            </div>
            <p className="text-xs text-muted mb-1">{product.vendorStoreName}</p>
            <div className="flex items-center gap-1 mb-2">
              <MapPin className="h-3 w-3 text-muted flex-shrink-0" />
              <span className="text-xs text-muted">{product.villageName}</span>
            </div>
            {product.rating && (
              <div className="flex items-center gap-1 mb-2">
                <Star className="h-3 w-3 text-gold-400 fill-gold-400" />
                <span className="text-xs font-medium text-earth-700">{product.rating.toFixed(1)}</span>
                <span className="text-xs text-muted">({product.reviewCount})</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-ivory-200">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold text-earth-800">{formatCurrency(displayPrice)}</span>
                <span className="text-xs text-muted">/{PRODUCT_UNITS[product.unit]?.toLowerCase() ?? product.unit.toLowerCase()}</span>
              </div>
              {hasDiscount && (
                <span className="text-xs text-muted line-through">{formatCurrency(product.price)}</span>
              )}
            </div>
            <Button
              size="sm"
              variant={product.stockQuantity <= 0 ? 'secondary' : 'default'}
              onClick={handleAddToCart}
              disabled={product.stockQuantity <= 0}
              className="rounded-xl"
            >
              <ShoppingCart className="h-3.5 w-3.5 mr-1" />
              Add
            </Button>
          </div>
        </div>
      </div>
    </Link>
  )
}
