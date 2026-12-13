import { useQuery } from '@tanstack/react-query'
import { TrendingUp, ShoppingBag, Package, AlertTriangle, CreditCard, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { vendorService } from '@/services/vendorService'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatDateTime, getOrderStatusColor } from '@/lib/utils'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts'

function StatCard({ title, value, sub, icon: Icon, color, loading }: {
  title: string; value: string; sub?: string; icon: React.ElementType; color: string; loading?: boolean
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted font-medium mb-1">{title}</p>
            {loading ? (
              <Skeleton className="h-7 w-24 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-earth-800">{value}</p>
            )}
            {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
          </div>
          <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function VendorDashboard() {
  const { user } = useAuthStore()

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['vendor-dashboard'],
    queryFn: vendorService.getDashboard,
    refetchInterval: 60000,
  })

  const { data: ordersPage } = useQuery({
    queryKey: ['vendor-orders-recent'],
    queryFn: () => vendorService.getOrders({ page: 0, size: 5 }),
  })

  const recentOrders = ordersPage?.content ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Good morning, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-muted text-sm mt-0.5">Here's your store overview for today</p>
        </div>
        <div className="flex gap-3">
          <Link to="/vendor/products/new">
            <Button size="sm">+ Add Product</Button>
          </Link>
          <Link to="/vendor/orders">
            <Button variant="outline" size="sm">View Orders</Button>
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Today's Revenue" value={formatCurrency(analytics?.todayRevenue ?? 0)} icon={TrendingUp} color="bg-forest-600" loading={isLoading} />
        <StatCard title="Total Orders" value={String(analytics?.totalOrders ?? 0)} icon={ShoppingBag} color="bg-terracotta-500" loading={isLoading} />
        <StatCard title="Pending Orders" value={String(analytics?.pendingOrders ?? 0)} sub="Need attention" icon={ShoppingBag} color="bg-gold-400" loading={isLoading} />
        <StatCard title="Products in Stock" value={String(analytics?.productsInStock ?? 0)} icon={Package} color="bg-sage-400" loading={isLoading} />
        <StatCard title="Low Stock Alerts" value={String(analytics?.lowStockAlerts ?? 0)} sub="Need restock" icon={AlertTriangle} color="bg-red-500" loading={isLoading} />
        <StatCard title="Outstanding Credit" value={formatCurrency(analytics?.outstandingCredit ?? 0)} sub="Customer credit" icon={CreditCard} color="bg-purple-500" loading={isLoading} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={analytics?.monthlyRevenue ?? []}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#245C45" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#245C45" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E9D2" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#245C45" strokeWidth={2} fill="url(#revenueGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top products */}
        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : (
              <div className="space-y-3">
                {(analytics?.topProducts ?? []).slice(0, 5).map((p, i) => (
                  <div key={p.productName} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-forest-100 rounded-lg flex items-center justify-center text-xs font-bold text-forest-700">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-earth-800 truncate">{p.productName}</p>
                      <p className="text-xs text-muted">{p.soldQuantity} sold</p>
                    </div>
                    <span className="text-sm font-semibold text-forest-700">{formatCurrency(p.revenue)}</span>
                  </div>
                ))}
                {(!analytics?.topProducts || analytics.topProducts.length === 0) && (
                  <p className="text-sm text-muted text-center py-4">No sales data yet</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <Link to="/vendor/orders">
            <Button variant="ghost" size="sm">
              View all <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.length === 0 ? (
            <div className="text-center py-10">
              <ShoppingBag className="h-10 w-10 text-sage-300 mx-auto mb-3" />
              <p className="text-muted text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory-100 border-b border-ivory-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Order</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Customer</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Amount</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-ivory-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-earth-700">{order.orderNumber}</td>
                      <td className="px-6 py-4 text-earth-800">{order.customerName}</td>
                      <td className="px-6 py-4 font-semibold text-earth-800">{formatCurrency(order.total)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted text-xs">{formatDateTime(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly orders bar chart */}
      <Card>
        <CardHeader>
          <CardTitle>Orders This Week</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-36 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={analytics?.weeklyOrders ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0E9D2" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#245C45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
