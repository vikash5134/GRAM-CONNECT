import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Layers, Users, Calendar, CheckCircle2 } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import { formatCurrency, formatDateTime, PRODUCT_UNITS } from '@/lib/utils'

export default function VendorBulkOrders() {
  const qc = useQueryClient()
  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['vendor-bulk-orders'],
    queryFn: vendorService.getBulkOrders,
  })

  const acceptMutation = useMutation({
    mutationFn: (id: string) => vendorService.acceptBulkOrder(id),
    onSuccess: () => {
      toast({ title: 'Bulk order accepted', variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-bulk-orders'] })
    },
    onError: (err) => toast({ title: 'Unable to accept', description: extractApiError(err), variant: 'destructive' }),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-earth-800">Community Bulk Orders</h1>
        <p className="text-sm text-muted mt-0.5">Review village group-buy campaigns targeting your products</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-2xl" />)}
        </div>
      ) : !campaigns || campaigns.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Layers className="h-12 w-12 text-sage-300 mx-auto mb-3" />
            <h3 className="font-semibold text-earth-800 mb-1">No bulk order campaigns</h3>
            <p className="text-sm text-muted">When customers create bulk order campaigns for your products, they will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => {
            const pct = c.targetQuantity > 0 ? Math.min(100, Math.round((c.currentQuantity / c.targetQuantity) * 100)) : 0
            return (
              <Card key={c.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-earth-800">{c.productName}</h3>
                        <Badge variant={c.status === 'ACTIVE' ? 'success' : 'secondary'}>{c.status}</Badge>
                        {c.isVendorAccepted && (
                          <Badge variant="default" className="gap-1"><CheckCircle2 className="h-3 w-3" /> Accepted</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted mt-1">
                        Started by {c.creatorName} · {c.villageName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-forest-700">
                        {formatCurrency(c.discountedPricePerUnit ?? c.pricePerUnit)}/{PRODUCT_UNITS[c.productUnit] ?? c.productUnit}
                      </p>
                      <p className="text-xs text-muted flex items-center justify-end gap-1 mt-0.5">
                        <Calendar className="h-3 w-3" /> Ends {formatDateTime(c.deadline)}
                      </p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div>
                    <div className="flex justify-between text-xs text-muted mb-1">
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {c.participantCount} participants</span>
                      <span>{c.currentQuantity} / {c.targetQuantity} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-ivory-200 rounded-full overflow-hidden">
                      <div className="h-full bg-forest-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  {!c.isVendorAccepted && c.status !== 'CANCELLED' && c.status !== 'EXPIRED' && (
                    <div className="flex justify-end pt-1">
                      <Button size="sm" loading={acceptMutation.isPending} onClick={() => acceptMutation.mutate(c.id)}>
                        Accept Bulk Order
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
