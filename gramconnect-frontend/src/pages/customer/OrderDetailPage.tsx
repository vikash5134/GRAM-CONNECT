import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, Clock, MapPin, Package, Store, Truck, XCircle } from 'lucide-react'
import { customerService } from '@/services/customerService'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency, formatDateTime, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils'
import type { OrderStatus } from '@/types'

const DELIVERY_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Order Placed' },
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'PREPARING', label: 'Preparing' },
  { status: 'READY_FOR_PICKUP', label: 'Ready' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { status: 'DELIVERED', label: 'Delivered' },
]

const PICKUP_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Order Placed' },
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'PREPARING', label: 'Preparing' },
  { status: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
  { status: 'DELIVERED', label: 'Picked Up' },
]

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['customer-order', id],
    queryFn: () => customerService.getOrder(id!),
    enabled: !!id,
  })

  const cancelMutation = useMutation({
    mutationFn: (reason: string) => customerService.cancelOrder(id!, reason),
    onSuccess: (updated) => {
      toast({ title: 'Order cancelled', description: `Order #${updated.orderNumber} cancelled.`, variant: 'success' })
      qc.invalidateQueries({ queryKey: ['customer-order', id] })
      qc.invalidateQueries({ queryKey: ['customer-orders'] })
    },
    onError: (err) => toast({ title: 'Unable to cancel', description: extractApiError(err), variant: 'destructive' }),
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ivory-100 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="min-h-screen bg-ivory-100 py-16 px-4 text-center">
        <XCircle className="h-12 w-12 text-red-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-earth-800 mb-2">Order not found</h2>
        <p className="text-sm text-muted mb-6">We couldn&apos;t load the details for this order.</p>
        <Link to="/customer/orders">
          <Button>Back to My Orders</Button>
        </Link>
      </div>
    )
  }

  const isCancelled = order.status === 'CANCELLED' || order.status === 'REJECTED'
  const steps = order.deliveryType === 'DELIVERY' ? DELIVERY_STEPS : PICKUP_STEPS
  const currentStepIndex = steps.findIndex((s) => s.status === order.status)
  const canCancel = order.status === 'PENDING' || order.status === 'ACCEPTED'

  return (
    <div className="min-h-screen bg-ivory-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <Link to="/customer/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to My Orders
        </Link>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-ivory-200 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold font-mono text-earth-800">#{order.orderNumber}</h1>
                <Badge className={getOrderStatusColor(order.status)}>
                  {order.status.replace(/_/g, ' ')}
                </Badge>
                <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                  {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Razorpay'} · {order.paymentStatus}
                </Badge>
              </div>
              {order.createdAt && (
                <p className="text-xs text-muted mt-2 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Placed on {formatDateTime(order.createdAt)}
                </p>
              )}
            </div>

            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50"
                loading={cancelMutation.isPending}
                onClick={() => {
                  if (window.confirm(`Cancel order #${order.orderNumber}?`)) {
                    cancelMutation.mutate('Cancelled by customer')
                  }
                }}
              >
                Cancel Order
              </Button>
            )}
          </div>

          {/* Progress tracker */}
          <div className="mt-6 pt-6 border-t border-ivory-200">
            {isCancelled ? (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700">
                <XCircle className="h-5 w-5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Order {order.status.toLowerCase()}</p>
                  {order.cancelReason && <p className="text-xs mt-0.5">Reason: {order.cancelReason}</p>}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-6 gap-3">
                {steps.map((step, idx) => {
                  const completed = currentStepIndex >= idx
                  return (
                    <div key={step.status} className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
                          completed ? 'bg-forest-600 text-white' : 'bg-ivory-200 text-muted'
                        }`}
                      >
                        {completed ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </div>
                      <span className={`text-xs font-medium ${completed ? 'text-earth-800' : 'text-muted'}`}>
                        {step.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Store & Delivery Info */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-ivory-200 p-5">
            <h2 className="text-sm font-semibold text-earth-800 mb-3 flex items-center gap-2">
              <Store className="h-4 w-4 text-forest-600" /> Vendor Details
            </h2>
            <p className="text-sm font-medium text-earth-800">{order.vendorStoreName || 'Village Vendor'}</p>
            {order.villageName && (
              <p className="text-xs text-muted mt-1 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {order.villageName}
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-ivory-200 p-5">
            <h2 className="text-sm font-semibold text-earth-800 mb-3 flex items-center gap-2">
              <Truck className="h-4 w-4 text-forest-600" /> Fulfillment
            </h2>
            <p className="text-sm font-medium text-earth-800">
              {order.deliveryType === 'DELIVERY' ? 'Home Delivery' : 'Self Pickup from Store'}
            </p>
            {order.deliveryAddress && (
              <p className="text-xs text-muted mt-1">
                {order.deliveryAddress.label ? `${order.deliveryAddress.label}: ` : ''}
                {order.deliveryAddress.doorNo}, {order.deliveryAddress.street}, {order.deliveryAddress.villageName} - {order.deliveryAddress.pincode}
              </p>
            )}
            {order.notes && <p className="text-xs text-muted mt-2">Note: {order.notes}</p>}
          </div>
        </div>

        {/* Items & Totals */}
        <div className="bg-white rounded-2xl border border-ivory-200 p-6">
          <h2 className="text-base font-semibold text-earth-800 mb-4">Order Items ({order.items.length})</h2>
          <div className="divide-y divide-ivory-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-12 h-12 rounded-xl object-cover bg-ivory-100 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-sage-100 flex items-center justify-center flex-shrink-0">
                      <Package className="h-5 w-5 text-sage-400" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-earth-800 truncate">{item.productName}</p>
                    <p className="text-xs text-muted">
                      {formatCurrency(item.discountPriceAtOrder ?? item.priceAtOrder)} × {item.quantity} ({item.unit.toLowerCase()})
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-earth-800 flex-shrink-0">
                  {formatCurrency(item.subtotal)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-ivory-200 space-y-2 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Delivery Charge</span>
              <span>{order.deliveryCharge === 0 ? 'FREE' : formatCurrency(order.deliveryCharge)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-forest-600">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base text-earth-800 pt-2 border-t border-ivory-200">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
