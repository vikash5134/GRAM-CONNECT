import { useQuery } from '@tanstack/react-query'
import { Truck, MapPin, Phone, KeyRound, Clock } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateTime, getOrderStatusColor } from '@/lib/utils'

export default function VendorDeliveries() {
  const { data: deliveries, isLoading } = useQuery({
    queryKey: ['vendor-deliveries'],
    queryFn: vendorService.getDeliveries,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-earth-800">Deliveries</h1>
        <p className="text-sm text-muted mt-0.5">Track home-delivery orders, assigned delivery partners, and handoff OTPs</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-2xl" />)}
        </div>
      ) : !deliveries || deliveries.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Truck className="h-12 w-12 text-sage-300 mx-auto mb-3" />
            <h3 className="font-semibold text-earth-800 mb-1">No delivery tasks yet</h3>
            <p className="text-sm text-muted">Delivery tasks appear automatically when customers place Home Delivery orders.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {deliveries.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-ivory-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-earth-800">#{d.orderNumber}</span>
                      <Badge className={getOrderStatusColor(d.orderStatus)}>Order: {d.orderStatus.replace(/_/g, ' ')}</Badge>
                      <Badge variant={d.status === 'DELIVERED' ? 'success' : 'secondary'}>
                        Delivery: {d.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted mt-2 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {d.createdAt ? formatDateTime(d.createdAt) : '—'}
                    </p>
                  </div>

                  {d.verificationCode && (
                    <div className="bg-forest-50 border border-forest-100 rounded-xl px-3 py-1.5 text-center">
                      <p className="text-[10px] uppercase text-forest-700 font-semibold flex items-center gap-1">
                        <KeyRound className="h-3 w-3" /> Handoff Code
                      </p>
                      <p className="font-mono text-base font-bold text-forest-700">{d.verificationCode}</p>
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-3 text-sm">
                  <div>
                    <p className="text-xs text-muted font-medium">Customer</p>
                    <p className="font-semibold text-earth-800">{d.customerName}</p>
                    {d.customerPhone && (
                      <p className="text-xs text-muted flex items-center gap-1 mt-0.5"><Phone className="h-3 w-3" /> {d.customerPhone}</p>
                    )}
                    {d.dropAddress && (
                      <p className="text-xs text-muted flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" /> {d.dropAddress}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted font-medium">Delivery Partner</p>
                    {d.partnerName ? (
                      <>
                        <p className="font-semibold text-earth-800">{d.partnerName}</p>
                        {d.partnerPhone && (
                          <p className="text-xs text-muted flex items-center gap-1 mt-0.5"><Phone className="h-3 w-3" /> {d.partnerPhone}</p>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-muted italic mt-0.5">Waiting for delivery partner to accept</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
