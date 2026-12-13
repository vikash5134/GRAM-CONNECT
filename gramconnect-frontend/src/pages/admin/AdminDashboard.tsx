import { useQuery } from '@tanstack/react-query'
import { Users, Store, MapPin, ShoppingBag, TrendingUp, Truck, Shield, MessageSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminService } from '@/services/adminService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminService.getDashboard,
    refetchInterval: 30000,
  })

  const { data: pendingVendors } = useQuery({
    queryKey: ['pending-vendors'],
    queryFn: adminService.getPendingVendors,
  })

  const stats = [
    { label: 'Total Users', value: analytics?.totalUsers ?? 0, icon: Users, color: 'bg-forest-600', format: (v: number) => v.toLocaleString() },
    { label: 'Active Vendors', value: analytics?.activeVendors ?? 0, icon: Store, color: 'bg-terracotta-500', format: (v: number) => v.toLocaleString() },
    { label: 'Villages', value: analytics?.registeredVillages ?? 0, icon: MapPin, color: 'bg-sage-500', format: (v: number) => v.toLocaleString() },
    { label: 'Total Orders', value: analytics?.totalOrders ?? 0, icon: ShoppingBag, color: 'bg-gold-500', format: (v: number) => v.toLocaleString() },
    { label: 'Transaction Volume', value: analytics?.totalTransactionVolume ?? 0, icon: TrendingUp, color: 'bg-purple-500', format: (v: number) => formatCurrency(v) },
    { label: 'Delivery Partners', value: analytics?.activeDeliveryPartners ?? 0, icon: Truck, color: 'bg-blue-500', format: (v: number) => v.toLocaleString() },
    { label: 'Pending Approvals', value: analytics?.pendingVendorApprovals ?? 0, icon: Shield, color: 'bg-gold-400', format: (v: number) => v.toLocaleString() },
    { label: 'Open Complaints', value: analytics?.reportedComplaints ?? 0, icon: MessageSquare, color: 'bg-red-500', format: (v: number) => v.toLocaleString() },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Admin Dashboard</h1>
          <p className="text-muted text-sm mt-0.5">Platform overview and management</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
              {isLoading ? (
                <Skeleton className="h-7 w-20" />
              ) : (
                <p className="text-2xl font-bold text-earth-800">{stat.format(stat.value)}</p>
              )}
              <p className="text-xs text-muted mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Growth chart */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Growth</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={analytics?.monthlyGrowth ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0E9D2" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="users" stroke="#245C45" strokeWidth={2} name="Users" dot={false} />
                <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#C66B45" strokeWidth={2} name="Orders" dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#E4B84B" strokeWidth={2} name="Revenue" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Pending vendor approvals */}
      {pendingVendors && pendingVendors.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pending Vendor Approvals</CardTitle>
            <Link to="/admin/vendors">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory-100 border-b border-ivory-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Store</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Village</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Applied</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {pendingVendors.slice(0, 5).map((vendor) => (
                    <VendorApprovalRow key={vendor.id} vendor={vendor} />
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top villages */}
      <Card>
        <CardHeader><CardTitle>Top Villages by Order Volume</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {(analytics?.topVillages ?? []).map((v, i) => (
                <div key={v.villageName} className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-forest-100 rounded-lg flex items-center justify-center text-xs font-bold text-forest-700">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-earth-800">{v.villageName}</span>
                      <span className="text-sm font-semibold text-forest-700">{v.orderCount} orders</span>
                    </div>
                    <div className="h-1.5 bg-ivory-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-forest-500 rounded-full"
                        style={{ width: `${Math.min(100, (v.orderCount / (analytics?.topVillages[0]?.orderCount ?? 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function VendorApprovalRow({ vendor }: { vendor: any }) {
  const qc = useQuery({ queryKey: ['pending-vendors'] })
  return (
    <tr className="hover:bg-ivory-50">
      <td className="px-6 py-4">
        <div>
          <p className="font-medium text-earth-800">{vendor.storeName}</p>
          <p className="text-xs text-muted">{vendor.categoryName}</p>
        </div>
      </td>
      <td className="px-6 py-4 text-muted text-sm">{vendor.villageName}</td>
      <td className="px-6 py-4 text-muted text-xs">{formatDateTime(vendor.createdAt)}</td>
      <td className="px-6 py-4">
        <div className="flex justify-end gap-2">
          <Link to={`/admin/vendors/${vendor.id}`}>
            <Button size="sm" variant="outline">Review</Button>
          </Link>
        </div>
      </td>
    </tr>
  )
}
