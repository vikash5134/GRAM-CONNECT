import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingBag, BarChart3, Users,
  CreditCard, Truck, Layers, Settings, Store, Bell, ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Overview', icon: LayoutDashboard, to: '/vendor/dashboard' },
  { label: 'Store Profile', icon: Store, to: '/vendor/store' },
  { label: 'Products', icon: Package, to: '/vendor/products' },
  { label: 'Orders', icon: ShoppingBag, to: '/vendor/orders' },
  { label: 'Inventory', icon: Layers, to: '/vendor/inventory' },
  { label: 'Analytics', icon: BarChart3, to: '/vendor/analytics' },
  { label: 'Credit Ledger', icon: CreditCard, to: '/vendor/credit' },
  { label: 'Customers', icon: Users, to: '/vendor/customers' },
  { label: 'Deliveries', icon: Truck, to: '/vendor/deliveries' },
  { label: 'Bulk Orders', icon: Layers, to: '/vendor/bulk-orders' },
  { label: 'Notifications', icon: Bell, to: '/vendor/notifications' },
  { label: 'Settings', icon: Settings, to: '/vendor/settings' },
]

export function VendorSidebar() {
  const location = useLocation()
  return (
    <aside className="w-60 flex-shrink-0 hidden lg:block">
      <div className="bg-white rounded-2xl shadow-card border border-ivory-200 overflow-hidden sticky top-20">
        <div className="p-4 bg-forest-600">
          <p className="text-xs text-forest-200 font-medium uppercase tracking-wider">Vendor Panel</p>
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
                    ? 'bg-forest-50 text-forest-700'
                    : 'text-earth-600 hover:bg-ivory-100 hover:text-earth-800',
                )}
              >
                <item.icon className={cn('h-4 w-4 flex-shrink-0', active ? 'text-forest-600' : 'text-muted group-hover:text-earth-700')} />
                {item.label}
                {active && <ChevronRight className="h-3 w-3 ml-auto text-forest-500" />}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
