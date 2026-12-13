import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Package, Store, MapPin, Truck, Clock, ArrowRight, XCircle, RefreshCw } from 'lucide-react'
import { customerService } from '@/services/customerService'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency, formatDateTime, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils'
import type { OrderStatus } from '@/types'

const STATUS_TABS: { label: string; value: string }[] = [
  { label: 'All Orders', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready', value: 'READY_FOR_PICKUP' },
  { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
]

const CANCELLABLE_STATUSES: OrderStatus[] = ['PENDING', 'ACCEPTED']

export default function OrdersPage() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)

  const { data: ordersPage, isLoading, isError, refetch } = useQuery({
    queryKey: ['customer-orders', statusFilter, page],
    queryFn: () =>
      customerService.getOrders({
        status: statusFilter || undefined,
        page,
        size: 10,
      }),
  })

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => customerService.cancelOrder(id, reason),
    onSuccess: (updated) => {
      toast({ title: 'Order cancelled', description: `Order #${updated.orderNumber} has been cancelled.`, variant: 'success' })
      qc.invalidateQueries({ queryKey: ['customer-orders'] })
    },
    onError: (err) => toast({ title: 'Unable to cancel order', description: extractApiError(err), variant: 'destructive' }),
  })

  const orders = ordersPage?.content ?? []

  const handleCancel = (orderId: string, orderNumber: string) => {
    if (!window.confirm(`Cancel order #${orderNumber}?`)) return
    cancelMutation.mutate({ id: orderId, reason: 'Cancelled by customer' })
  }

  return (
    <div className="min-h-screen bg-ivory-100 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-earth-800">My Orders</h1>
            <p className="text-sm text-muted mt-0.5">Track your active and past village marketplace orders</p>
          </div>
          <Link to="/marketplace">
            <Button variant="outline" size="sm">Browse Marketplace</Button>
          </Link>
        </div>

        {/* Status tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || 'ALL'}
              onClick={() => {
                setStatusFilter(tab.value)
                setPage(0)
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                statusFilter === tab.value
                  ? 'bg-forest-600 text-white border-forest-600'
                  : 'bg-white text-earth-700 border-ivory-200 hover:border-forest-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white rounded-2xl border border-ivory-200 p-12 text-center">
            <XCircle className="h-10 w-10 text-red-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-earth-800 mb-1">Could not load your orders</h3>
            <p className="text-sm text-muted mb-4">Please check your connection and try again.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 mr-1.5" /> Retry
            </Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-ivory-200 p-12 text-center">
            <div className="w-16 h-16 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="h-8 w-8 text-sage-400" />
            </div>
            <h3 className="text-lg font-semibold text-earth-800 mb-2">
              {statusFilter ? 'No orders with this status' : 'No orders yet'}
            </h3>
            <p className="text-sm text-muted mb-6">
              {statusFilter
                ? 'Try selecting another status filter or view all orders.'
                : 'Add fresh produce and groceries from local shops to place your first order.'}
            </p>
            {statusFilter ? (
              <Button variant="outline" onClick={() => setStatusFilter('')}>Show All Orders</Button>
            ) : (
              <Link to="/marketplace">
                <Button>Explore Marketplace</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-ivory-200 shadow-card p-5 hover:border-forest-200 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-ivory-200">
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
                      {order.vendorStoreName && (
                        <span className="flex items-center gap-1 text-earth-700 font-medium">
                          <Store className="h-3.5 w-3.5 text-forest-600" />
                          {order.vendorStoreName}
                        </span>
                      )}
                      {order.villageName && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {order.villageName}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" />
                        {order.deliveryType === 'DELIVERY' ? 'Home Delivery' : 'Self Pickup'}
                      </span>
                      {order.createdAt && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDateTime(order.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-muted">Order Total</p>
                    <p className="text-lg font-bold text-earth-800">{formatCurrency(order.total)}</p>
                  </div>
                </div>

                {/* Items preview */}
                <div className="py-3 space-y-2">
                  {order.items.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="w-10 h-10 rounded-lg object-cover bg-ivory-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-sage-100 flex items-center justify-center flex-shrink-0">
                            <Package className="h-4 w-4 text-sage-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-earth-800 truncate">{item.productName}</p>
                          <p className="text-xs text-muted">Qty: {item.quantity} ({item.unit.toLowerCase()})</p>
                        </div>
                      </div>
                      <span className="font-medium text-earth-800 flex-shrink-0">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-xs text-muted pt-1">+{order.items.length - 3} more item(s)</p>
                  )}
                </div>

                {/* Footer actions */}
                <div className="pt-3 border-t border-ivory-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-muted">
                    {order.cancelReason && (
                      <span className="text-red-600">Reason: {order.cancelReason}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {CANCELLABLE_STATUSES.includes(order.status) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        loading={cancelMutation.isPending}
                        onClick={() => handleCancel(order.id, order.orderNumber)}
                      >
                        Cancel Order
                      </Button>
                    )}
                    <Link to={`/customer/orders/${order.id}`}>
                      <Button size="sm">
                        Track & Details <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* Pagination */}
            {ordersPage && ordersPage.totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="px-4 py-2 text-sm text-muted">
                  Page {page + 1} of {ordersPage.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={ordersPage.last}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
