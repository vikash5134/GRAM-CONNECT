import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { MapPin, Package, CreditCard, Truck, Store, CheckCircle } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { customerService } from '@/services/customerService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency } from '@/lib/utils'

const checkoutSchema = z.object({
  deliveryType: z.enum(['PICKUP', 'DELIVERY']),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'RAZORPAY']),
  deliveryAddressId: z.string().optional(),
  notes: z.string().optional(),
})

type CheckoutForm = z.infer<typeof checkoutSchema>

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, vendorId, getSubtotal, getDeliveryCharge, getTotal, clearCart } = useCartStore()
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrder, setPlacedOrder] = useState<any>(null)

  const { data: addresses } = useQuery({
    queryKey: ['customer-addresses'],
    queryFn: customerService.getAddresses,
  })

  const { register, handleSubmit, watch, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { deliveryType: 'PICKUP', paymentMethod: 'CASH_ON_DELIVERY' },
  })

  const deliveryType = watch('deliveryType')
  const paymentMethod = watch('paymentMethod')

  const orderMutation = useMutation({
    mutationFn: customerService.placeOrder,
    onSuccess: (order) => {
      clearCart()
      setPlacedOrder(order)
      setOrderPlaced(true)
      toast({ title: 'Order placed!', description: `Order ${order.orderNumber} confirmed.`, variant: 'success' })
    },
    onError: (err) => toast({ title: 'Order failed', description: extractApiError(err), variant: 'destructive' }),
  })

  const onSubmit = async (data: CheckoutForm) => {
    if (!vendorId || items.length === 0) {
      toast({ title: 'Cart is empty', variant: 'destructive' })
      return
    }
    if (data.deliveryType === 'DELIVERY' && !data.deliveryAddressId) {
      toast({ title: 'Select delivery address', variant: 'destructive' })
      return
    }

    if (data.paymentMethod === 'RAZORPAY') {
      await handleRazorpay(data)
    } else {
      orderMutation.mutate({
        vendorId,
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        deliveryType: data.deliveryType,
        deliveryAddressId: data.deliveryAddressId,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
      })
    }
  }

  const handleRazorpay = async (data: CheckoutForm) => {
    try {
      // First place the order to get order ID
      const order = await customerService.placeOrder({
        vendorId: vendorId!,
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        deliveryType: data.deliveryType,
        deliveryAddressId: data.deliveryAddressId,
        paymentMethod: 'RAZORPAY',
        notes: data.notes,
      })

      const paymentData = await customerService.initiateRazorpayPayment(order.id)

      const razorpay = new (window as any).Razorpay({
        key: paymentData.key,
        amount: paymentData.amount,
        currency: paymentData.currency,
        order_id: paymentData.razorpayOrderId,
        name: 'GramConnect',
        description: `Order ${order.orderNumber}`,
        handler: async (response: any) => {
          await customerService.verifyRazorpayPayment({
            orderId: order.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          })
          clearCart()
          setPlacedOrder(order)
          setOrderPlaced(true)
          toast({ title: 'Payment successful!', variant: 'success' })
        },
        modal: { ondismiss: () => toast({ title: 'Payment cancelled', variant: 'warning' }) },
      })
      razorpay.open()
    } catch (err) {
      toast({ title: 'Payment error', description: extractApiError(err), variant: 'destructive' })
    }
  }

  if (orderPlaced && placedOrder) {
    return (
      <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-forest-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-forest-600" />
          </div>
          <h2 className="text-2xl font-bold text-earth-800 mb-2">Order Placed!</h2>
          <p className="text-muted mb-1">Your order has been confirmed.</p>
          <p className="text-sm font-mono bg-ivory-200 rounded-lg px-4 py-2 inline-block mt-2 mb-6">
            #{placedOrder.orderNumber}
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => navigate(`/customer/orders/${placedOrder.id}`)}>
              Track Order
            </Button>
            <Button variant="outline" onClick={() => navigate('/marketplace')}>
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-ivory-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-earth-800 mb-6">Checkout</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* Delivery type */}
              <div className="bg-white rounded-2xl border border-ivory-200 p-5">
                <h3 className="font-semibold text-earth-800 mb-4 flex items-center gap-2">
                  <Truck className="h-4 w-4 text-forest-600" /> Fulfillment Method
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'PICKUP', label: 'Self Pickup', desc: 'Collect from store', icon: Store },
                    { value: 'DELIVERY', label: 'Home Delivery', desc: 'Deliver to address', icon: MapPin },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        deliveryType === opt.value ? 'border-forest-500 bg-forest-50' : 'border-ivory-200 hover:border-forest-300'
                      }`}
                    >
                      <input type="radio" value={opt.value} {...register('deliveryType')} className="sr-only" />
                      <opt.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${deliveryType === opt.value ? 'text-forest-600' : 'text-muted'}`} />
                      <div>
                        <p className={`text-sm font-semibold ${deliveryType === opt.value ? 'text-forest-700' : 'text-earth-700'}`}>{opt.label}</p>
                        <p className="text-xs text-muted">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {deliveryType === 'DELIVERY' && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-earth-700 mb-2">Delivery Address</label>
                    {addresses && addresses.length > 0 ? (
                      <div className="space-y-2">
                        {addresses.map((addr) => (
                          <label key={addr.id} className="flex gap-3 p-3 rounded-xl border border-ivory-200 cursor-pointer hover:border-forest-300">
                            <input type="radio" value={addr.id} {...register('deliveryAddressId')} className="mt-0.5" />
                            <div>
                              <p className="text-sm font-medium text-earth-800">{addr.label}</p>
                              <p className="text-xs text-muted">{addr.doorNo}, {addr.street}, {addr.villageName} - {addr.pincode}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted p-3 bg-ivory-100 rounded-xl">No saved addresses. <a href="/customer/addresses" className="text-forest-600 hover:underline">Add one</a></p>
                    )}
                  </div>
                )}
              </div>

              {/* Payment */}
              <div className="bg-white rounded-2xl border border-ivory-200 p-5">
                <h3 className="font-semibold text-earth-800 mb-4 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-forest-600" /> Payment Method
                </h3>
                <div className="space-y-2">
                  {[
                    { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', desc: 'Pay when you receive or pickup' },
                    { value: 'RAZORPAY', label: 'Pay Online (Razorpay)', desc: 'UPI, Card, Net Banking' },
                  ].map((opt) => (
                    <label key={opt.value} className={`flex gap-3 p-3 rounded-xl border cursor-pointer transition-all ${paymentMethod === opt.value ? 'border-forest-500 bg-forest-50' : 'border-ivory-200'}`}>
                      <input type="radio" value={opt.value} {...register('paymentMethod')} className="mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-earth-800">{opt.label}</p>
                        <p className="text-xs text-muted">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-ivory-200 p-5">
                <Input label="Order Notes (optional)" placeholder="Any special instructions for the vendor" {...register('notes')} />
              </div>
            </div>

            {/* Summary */}
            <div>
              <div className="bg-white rounded-2xl border border-ivory-200 p-5 sticky top-24">
                <h3 className="font-semibold text-earth-800 mb-4">Order Summary</h3>
                <div className="space-y-2 mb-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-earth-700 truncate">{item.productName} × {item.quantity}</span>
                      <span className="text-earth-800 font-medium ml-2">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
                <hr className="border-ivory-200 mb-3" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Subtotal</span>
                    <span>{formatCurrency(getSubtotal())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Delivery</span>
                    <span>{getDeliveryCharge() === 0 ? 'FREE' : formatCurrency(getDeliveryCharge())}</span>
                  </div>
                  <hr className="border-ivory-200" />
                  <div className="flex justify-between font-bold text-base">
                    <span>Total</span>
                    <span>{formatCurrency(getTotal())}</span>
                  </div>
                </div>

                <Button type="submit" className="w-full mt-5" size="lg" loading={orderMutation.isPending}>
                  Place Order
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
