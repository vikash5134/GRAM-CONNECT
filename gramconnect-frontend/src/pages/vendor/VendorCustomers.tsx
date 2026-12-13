import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Users, Search, Phone, Mail } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatDateTime } from '@/lib/utils'

export default function VendorCustomers() {
  const [search, setSearch] = useState('')
  const { data: customers, isLoading } = useQuery({
    queryKey: ['vendor-customers'],
    queryFn: vendorService.getCustomers,
  })

  const filtered = (customers ?? []).filter((c) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      c.name?.toLowerCase().includes(q) ||
      c.phone?.includes(q) ||
      c.email?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Customers</h1>
          <p className="text-sm text-muted mt-0.5">Village customers who have ordered from your store</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or phone..."
            className="input-base pl-9 text-sm"
          />
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Customer Directory ({filtered.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-sage-300 mx-auto mb-3" />
              <h3 className="font-semibold text-earth-800 mb-1">No customers yet</h3>
              <p className="text-sm text-muted">Customers appear here automatically once they place an order.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory-100 border-b border-ivory-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Customer</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Contact</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Orders</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Total Spent</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Credit Due</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-muted uppercase">Last Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-100">
                  {filtered.map((c) => (
                    <tr key={c.customerId} className="hover:bg-ivory-50">
                      <td className="px-6 py-4 font-semibold text-earth-800">{c.name}</td>
                      <td className="px-6 py-4 text-xs text-muted space-y-0.5">
                        <p className="flex items-center gap-1"><Phone className="h-3 w-3" /> {c.phone}</p>
                        <p className="flex items-center gap-1"><Mail className="h-3 w-3" /> {c.email}</p>
                      </td>
                      <td className="px-6 py-4 font-medium">{c.totalOrders}</td>
                      <td className="px-6 py-4 font-semibold text-forest-700">{formatCurrency(c.totalSpent)}</td>
                      <td className="px-6 py-4 font-medium text-earth-800">{formatCurrency(c.outstandingCredit)}</td>
                      <td className="px-6 py-4 text-xs text-muted">{c.lastOrderAt ? formatDateTime(c.lastOrderAt) : '—'}</td>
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
