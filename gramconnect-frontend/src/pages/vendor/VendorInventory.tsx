import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Layers, Plus, Minus, AlertTriangle, Package, History } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatDateTime, PRODUCT_UNITS } from '@/lib/utils'

export default function VendorInventory() {
  const qc = useQueryClient()
  const [selectedProductId, setSelectedProductId] = useState('')
  const [quantityDelta, setQuantityDelta] = useState(10)
  const [reason, setReason] = useState('Fresh stock arrival')

  const { data: productsPage, isLoading } = useQuery({
    queryKey: ['vendor-inventory-products'],
    queryFn: () => vendorService.getProducts({ page: 0, size: 100 }),
  })

  const { data: transactions } = useQuery({
    queryKey: ['vendor-inventory-transactions'],
    queryFn: vendorService.getInventoryTransactions,
  })

  const adjustMutation = useMutation({
    mutationFn: ({ productId, qty, note }: { productId: string; qty: number; note: string }) =>
      vendorService.adjustStock(productId, qty, note),
    onSuccess: (updated) => {
      toast({ title: 'Stock updated', description: `${updated.name} → ${updated.stockQuantity} in stock`, variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-inventory-products'] })
      qc.invalidateQueries({ queryKey: ['vendor-inventory-transactions'] })
      qc.invalidateQueries({ queryKey: ['vendor-products'] })
      qc.invalidateQueries({ queryKey: ['vendor-dashboard'] })
    },
    onError: (err) => toast({ title: 'Adjustment failed', description: extractApiError(err), variant: 'destructive' }),
  })

  const products = productsPage?.content ?? []
  const lowStockCount = products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold).length
  const outOfStockCount = products.filter(p => p.stockQuantity <= 0).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-earth-800">Inventory Management</h1>
        <p className="text-sm text-muted mt-0.5">Monitor stock levels, restock items, and view stock movement history</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Package className="h-5 w-5 text-forest-600" />
            <div>
              <p className="text-xs text-muted">Active SKUs</p>
              <p className="text-lg font-bold text-earth-800">{products.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-gold-400" />
            <div>
              <p className="text-xs text-muted">Low Stock</p>
              <p className="text-lg font-bold text-earth-800">{lowStockCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Layers className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-xs text-muted">Out of Stock</p>
              <p className="text-lg font-bold text-earth-800">{outOfStockCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick adjustment */}
      <Card>
        <CardHeader><CardTitle>Quick Stock Adjustment</CardTitle></CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!selectedProductId) {
                toast({ title: 'Select a product', variant: 'warning' })
                return
              }
              adjustMutation.mutate({ productId: selectedProductId, qty: quantityDelta, note: reason || 'Manual adjustment' })
            }}
            className="grid sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">Product</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="input-base"
              >
                <option value="">Select product...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.stockQuantity})</option>
                ))}
              </select>
            </div>
            <Input
              label="Qty Change (+/-)"
              type="number"
              value={quantityDelta}
              onChange={(e) => setQuantityDelta(Number(e.target.value))}
            />
            <Input
              label="Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <Button type="submit" loading={adjustMutation.isPending}>Apply Adjustment</Button>
          </form>
        </CardContent>
      </Card>

      {/* Current stock table */}
      <Card>
        <CardHeader><CardTitle>Current Stock Levels</CardTitle></CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory-100 border-b border-ivory-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Product</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Stock</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Threshold</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-muted uppercase">Quick Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-ivory-50">
                      <td className="px-6 py-3.5 font-medium text-earth-800">
                        {p.name} <span className="text-xs text-muted">({PRODUCT_UNITS[p.unit]})</span>
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-earth-800">{p.stockQuantity}</td>
                      <td className="px-6 py-3.5 text-muted">{p.lowStockThreshold}</td>
                      <td className="px-6 py-3.5">
                        {p.stockQuantity <= 0 ? (
                          <Badge variant="error">Out of Stock</Badge>
                        ) : p.stockQuantity <= p.lowStockThreshold ? (
                          <Badge variant="warning">Low Stock</Badge>
                        ) : (
                          <Badge variant="success">Healthy</Badge>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={p.stockQuantity <= 0 || adjustMutation.isPending}
                            onClick={() => adjustMutation.mutate({ productId: p.id, qty: -1, note: 'Quick decrement' })}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={adjustMutation.isPending}
                            onClick={() => adjustMutation.mutate({ productId: p.id, qty: 5, note: 'Quick +5 restock' })}
                          >
                            <Plus className="h-3.5 w-3.5 mr-1" /> 5
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent stock movement history */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><History className="h-4 w-4 text-forest-600" /> Recent Stock Movements</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!transactions || transactions.length === 0 ? (
            <p className="text-sm text-muted text-center py-8">No inventory movements recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory-100 border-b border-ivory-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Product</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Type</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Change</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">After</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Notes</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {transactions.slice(0, 15).map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-6 py-3 font-medium text-earth-800">{tx.productName}</td>
                      <td className="px-6 py-3"><Badge variant="secondary">{tx.type}</Badge></td>
                      <td className="px-6 py-3 font-medium">{tx.quantity}</td>
                      <td className="px-6 py-3 text-muted">{tx.stockAfter}</td>
                      <td className="px-6 py-3 text-muted">{tx.notes || '—'}</td>
                      <td className="px-6 py-3 text-xs text-muted">{tx.createdAt ? formatDateTime(tx.createdAt) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
