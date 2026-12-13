import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Download, TrendingUp, ShoppingBag, Package, CreditCard } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { formatCurrency } from '@/lib/utils'

export default function VendorAnalytics() {
  const [exporting, setExporting] = useState(false)

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['vendor-analytics'],
    queryFn: () => vendorService.getAnalytics(),
  })

  const handleExport = async () => {
    setExporting(true)
    try {
      const blob = await vendorService.exportSalesReport()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'gramconnect-sales-report.csv'
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: 'Sales report downloaded', variant: 'success' })
    } catch {
      toast({ title: 'Export failed', variant: 'destructive' })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Analytics & Reports</h1>
          <p className="text-sm text-muted mt-0.5">Track revenue trends, top-selling products, and order breakdown</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} loading={exporting}>
          <Download className="h-4 w-4 mr-1.5" /> Export CSV
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <TrendingUp className="h-5 w-5 text-forest-600" />
            <div>
              <p className="text-xs text-muted">Today&apos;s Revenue</p>
              <p className="text-lg font-bold text-earth-800">{formatCurrency(analytics?.todayRevenue ?? 0)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-terracotta-500" />
            <div>
              <p className="text-xs text-muted">Total Orders</p>
              <p className="text-lg font-bold text-earth-800">{analytics?.totalOrders ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Package className="h-5 w-5 text-sage-400" />
            <div>
              <p className="text-xs text-muted">Products in Stock</p>
              <p className="text-lg font-bold text-earth-800">{analytics?.productsInStock ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-purple-500" />
            <div>
              <p className="text-xs text-muted">Outstanding Credit</p>
              <p className="text-lg font-bold text-earth-800">{formatCurrency(analytics?.outstandingCredit ?? 0)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>6-Month Revenue</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={analytics?.monthlyRevenue ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E9D2" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#245C45" fill="#245C45" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Last 7 Days Orders</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={analytics?.weeklyOrders ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E9D2" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#245C45" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Top Selling Products</CardTitle></CardHeader>
          <CardContent>
            {!analytics?.topProducts || analytics.topProducts.length === 0 ? (
              <p className="text-sm text-muted text-center py-6">No product sales recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {analytics.topProducts.map((p, i) => (
                  <div key={p.productName} className="flex items-center justify-between p-3 rounded-xl bg-ivory-100">
                    <div>
                      <p className="text-sm font-semibold text-earth-800">{i + 1}. {p.productName}</p>
                      <p className="text-xs text-muted">{p.soldQuantity} units sold</p>
                    </div>
                    <span className="font-bold text-forest-700">{formatCurrency(p.revenue)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Order Status Breakdown</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {(analytics?.orderStatusBreakdown ?? []).map((s) => (
                <div key={s.status} className="p-3 rounded-xl bg-ivory-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-earth-700">{s.status.replace(/_/g, ' ')}</span>
                  <span className="text-sm font-bold text-earth-800">{s.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
