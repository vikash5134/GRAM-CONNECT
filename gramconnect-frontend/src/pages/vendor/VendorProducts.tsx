import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit, Trash2, Package, AlertTriangle, Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { vendorService } from '@/services/vendorService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency, PRODUCT_UNITS } from '@/lib/utils'

export default function VendorProducts() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const qc = useQueryClient()

  const { data: productsPage, isLoading } = useQuery({
    queryKey: ['vendor-products', search, page],
    queryFn: () => vendorService.getProducts({ search, page, size: 20 }),
  })

  const deleteMutation = useMutation({
    mutationFn: vendorService.deleteProduct,
    onSuccess: () => {
      toast({ title: 'Product deleted', variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-products'] })
    },
    onError: (err) => toast({ title: 'Error', description: extractApiError(err), variant: 'destructive' }),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      vendorService.updateProduct(id, { isActive } as any),
    onSuccess: () => {
      toast({ title: 'Product updated', variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-products'] })
    },
  })

  const products = productsPage?.content ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Products</h1>
          <p className="text-muted text-sm">{productsPage?.totalElements ?? 0} products in your store</p>
        </div>
        <Link to="/vendor/products/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" /> Add Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-3">
            <Input
              placeholder="Search products..."
              leftIcon={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0) }}
              className="max-w-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-12 w-12 text-sage-300 mx-auto mb-3" />
              <h3 className="font-semibold text-earth-800 mb-1">No products yet</h3>
              <p className="text-muted text-sm mb-4">Add your first product to start selling.</p>
              <Link to="/vendor/products/new">
                <Button>Add Product</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory-100 border-b border-ivory-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Product</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Category</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Price</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Stock</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-ivory-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {product.imageUrls?.[0] ? (
                            <img src={product.imageUrls[0]} alt={product.name}
                              className="w-10 h-10 rounded-lg object-cover bg-ivory-100"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-sage-100 flex items-center justify-center">
                              <Package className="h-4 w-4 text-sage-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-earth-800">{product.name}</p>
                            <p className="text-xs text-muted">Unit: {PRODUCT_UNITS[product.unit]}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted">{product.categoryName}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-earth-800">{formatCurrency(product.discountPrice ?? product.price)}</p>
                          {product.discountPrice && (
                            <p className="text-xs text-muted line-through">{formatCurrency(product.price)}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {product.stockQuantity <= product.lowStockThreshold && product.stockQuantity > 0 && (
                            <AlertTriangle className="h-3.5 w-3.5 text-gold-500" />
                          )}
                          <span className={product.stockQuantity === 0 ? 'text-red-500 font-medium' : 'text-earth-700'}>
                            {product.stockQuantity}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={product.isActive ? 'success' : 'secondary'}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleMutation.mutate({ id: product.id, isActive: !product.isActive })}
                            className="p-1.5 hover:bg-ivory-100 rounded-lg transition-colors text-muted hover:text-earth-700"
                            title={product.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {product.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                          <Link to={`/vendor/products/${product.id}/edit`}>
                            <button className="p-1.5 hover:bg-forest-50 rounded-lg transition-colors text-muted hover:text-forest-600">
                              <Edit className="h-4 w-4" />
                            </button>
                          </Link>
                          <button
                            onClick={() => {
                              if (confirm('Delete this product?')) {
                                deleteMutation.mutate(product.id)
                              }
                            }}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-muted hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {productsPage && productsPage.totalPages > 1 && (
                <div className="flex justify-center gap-2 p-4 border-t border-ivory-200">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
                  <span className="flex items-center px-3 text-sm text-muted">Page {page + 1} of {productsPage.totalPages}</span>
                  <Button variant="outline" size="sm" disabled={productsPage.last} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
