import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ShoppingBag, Phone, MapPin, Truck, Clock, Package } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency, formatDateTime, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils'
import type { Order, OrderStatus } from '@/types'

const TABS: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready', value: 'READY_FOR_PICKUP' },
  { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled / Rejected', value: 'CANCELLED' },
]

function getNextActions(order: Order): { label: string; status: OrderStatus; variant?: 'default' | 'outline' | 'destructive' }[] {
  switch (order.status) {
    case 'PENDING':
      return [
        { label: 'Accept Order', status: 'ACCEPTED', variant: 'default' },
        { label: 'Reject', status: 'REJECTED', variant: 'destructive' },
      ]
    case 'ACCEPTED':
      return [
        { label: 'Start Preparing', status: 'PREPARING', variant: 'default' },
        { label: 'Cancel', status: 'CANCELLED', variant: 'outline' },
      ]
    case 'PREPARING':
      return [{ label: 'Mark Ready', status: 'READY_FOR_PICKUP', variant: 'default' }]
    case 'READY_FOR_PICKUP':
      return order.deliveryType === 'DELIVERY'
        ? [
            { label: 'Out for Delivery', status: 'OUT_FOR_DELIVERY', variant: 'default' },
            { label: 'Mark Delivered', status: 'DELIVERED', variant: 'outline' },
          ]
        : [{ label: 'Mark Picked Up', status: 'DELIVERED', variant: 'default' }]
    case 'OUT_FOR_DELIVERY':
      return [{ label: 'Mark Delivered', status: 'DELIVERED', variant: 'default' }]
    default:
      return []
  }
}

export default function VendorOrders() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)

  const { data: ordersPage, isLoading } = useQuery({
    queryKey: ['vendor-orders', statusFilter, page],
    queryFn: () => vendorService.getOrders({ status: statusFilter || undefined, page, size: 15 }),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason?: string }) =>
      vendorService.updateOrderStatus(id, status, reason),
    onSuccess: (updated) => {
      toast({ title: 'Order updated', description: `#${updated.orderNumber} → ${updated.status.replace(/_/g, ' ')}`, variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-orders'] })
      qc.invalidateQueries({ queryKey: ['vendor-orders-recent'] })
      qc.invalidateQueries({ queryKey: ['vendor-dashboard'] })
    },
    onError: (err) => toast({ title: 'Update failed', description: extractApiError(err), variant: 'destructive' }),
  })

  const orders = ordersPage?.content ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-earth-800">Orders</h1>
        <p className="text-sm text-muted mt-0.5">Accept incoming orders, update preparation progress, and complete handoffs</p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value || 'ALL'}
            onClick={() => { setStatusFilter(t.value); setPage(0) }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              statusFilter === t.value
                ? 'bg-forest-600 text-white border-forest-600'
                : 'bg-white text-earth-700 border-ivory-200 hover:border-forest-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44 w-full rounded-2xl" />)}
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <ShoppingBag className="h-12 w-12 text-sage-300 mx-auto mb-3" />
            <h3 className="font-semibold text-earth-800 mb-1">No orders found</h3>
            <p className="text-sm text-muted">Orders placed by village customers will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const actions = getNextActions(order)
            return (
              <Card key={order.id}>
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-ivory-200">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-earth-800">#{order.orderNumber}</span>
                        <Badge className={getOrderStatusColor(order.status)}>
                          {order.status.replace(/_/g, ' ')}
                        </Badge>
                        <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                          {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'COD' : 'Online'} · {order.paymentStatus}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted mt-2">
                        <span className="font-medium text-earth-800">{order.customerName || 'Customer'}</span>
                        {order.customerPhone && (
                          <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {order.customerPhone}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Truck className="h-3 w-3" /> {order.deliveryType === 'DELIVERY' ? 'Home Delivery' : 'Self Pickup'}
                        </span>
                        {order.createdAt && (
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {formatDateTime(order.createdAt)}</span>
                        )}
                      </div>
                      {order.deliveryAddress && (
                        <p className="text-xs text-muted mt-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {order.deliveryAddress.doorNo}, {order.deliveryAddress.street}, {order.deliveryAddress.villageName} - {order.deliveryAddress.pincode}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-muted">Total</p>
                      <p className="text-lg font-bold text-earth-800">{formatCurrency(order.total)}</p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="py-3 space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2.5">
                          <Package className="h-4 w-4 text-sage-400" />
                          <span className="font-medium text-earth-800">{item.productName}</span>
                          <span className="text-xs text-muted">× {item.quantity} ({item.unit.toLowerCase()})</span>
                        </div>
                        <span className="font-medium text-earth-800">{formatCurrency(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>

                  {order.notes && (
                    <p className="text-xs text-muted bg-ivory-100 rounded-lg px-3 py-2 mb-3">Note: {order.notes}</p>
                  )}

                  {actions.length > 0 && (
                    <div className="pt-3 border-t border-ivory-200 flex flex-wrap justify-end gap-2">
                      {actions.map((act) => (
                        <Button
                          key={act.status}
                          size="sm"
                          variant={act.variant ?? 'default'}
                          loading={statusMutation.isPending}
                          onClick={() => {
                            let reason: string | undefined
                            if (act.status === 'REJECTED' || act.status === 'CANCELLED') {
                              const input = window.prompt(`Reason for ${act.status.toLowerCase()} (optional):`)
                              if (input === null) return
                              reason = input || undefined
                            }
                            statusMutation.mutate({ id: order.id, status: act.status, reason })
                          }}
                        >
                          {act.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}

          {ordersPage && ordersPage.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <span className="px-3 py-1.5 text-sm text-muted">Page {page + 1} of {ordersPage.totalPages}</span>
              <Button variant="outline" size="sm" disabled={ordersPage.last} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
