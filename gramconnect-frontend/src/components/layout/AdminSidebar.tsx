import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, Store, Package, MapPin, ShoppingBag,
  Truck, CreditCard, Layers, MessageSquare, BarChart3, Settings, Shield
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Overview', icon: LayoutDashboard, to: '/admin/dashboard' },
  { label: 'Users', icon: Users, to: '/admin/users' },
  { label: 'Vendor Verification', icon: Shield, to: '/admin/vendors' },
  { label: 'Products', icon: Package, to: '/admin/products' },
  { label: 'Villages', icon: MapPin, to: '/admin/villages' },
  { label: 'Orders', icon: ShoppingBag, to: '/admin/orders' },
  { label: 'Deliveries', icon: Truck, to: '/admin/deliveries' },
  { label: 'Payments', icon: CreditCard, to: '/admin/payments' },
  { label: 'Bulk Orders', icon: Layers, to: '/admin/bulk-orders' },
  { label: 'Complaints', icon: MessageSquare, to: '/admin/complaints' },
  { label: 'Analytics', icon: BarChart3, to: '/admin/analytics' },
  { label: 'Settings', icon: Settings, to: '/admin/settings' },
]

export function AdminSidebar() {
  const location = useLocation()
  return (
    <aside className="w-60 flex-shrink-0 hidden lg:block">
      <div className="bg-white rounded-2xl shadow-card border border-ivory-200 overflow-hidden sticky top-20">
        <div className="p-4 bg-earth-800">
          <p className="text-xs text-ivory-300 font-medium uppercase tracking-wider">Admin Panel</p>
        </div>
        <nav className="p-2">
          {navItems.map((item) => {
            const active = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                  active
                    ? 'bg-earth-50 text-earth-800'
                    : 'text-earth-600 hover:bg-ivory-100 hover:text-earth-800',
                )}
              >
                <item.icon className={cn('h-4 w-4 flex-shrink-0', active ? 'text-earth-700' : 'text-muted')} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
