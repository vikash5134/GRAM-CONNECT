import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Bell, Menu, X, LogOut, User, Package, LayoutDashboard, ChevronDown } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { authService } from '@/services/authService'
import { Button } from '@/components/ui/button'
import { getInitials } from '@/lib/utils'

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, isAuthenticated, clearAuth } = useAuthStore()
  const cartCount = useCartStore((s) => s.getItemCount())
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    try { await authService.logout() } catch {}
    clearAuth()
    navigate('/')
  }

  const getDashboardLink = () => {
    if (!user) return '/login'
    switch (user.role) {
      case 'VENDOR': return '/vendor/dashboard'
      case 'DELIVERY_PARTNER': return '/delivery/dashboard'
      case 'ADMIN': return '/admin/dashboard'
      default: return '/customer/home'
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-nav border-b border-ivory-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-forest-600 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9,22 9,12 15,12 15,22"/>
              </svg>
            </div>
            <div>
              <span className="text-lg font-bold text-forest-700">Gram</span>
              <span className="text-lg font-bold text-terracotta-500">Connect</span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/marketplace" className={`nav-link text-sm ${location.pathname.startsWith('/marketplace') ? 'text-forest-600 font-semibold' : ''}`}>
              Marketplace
            </Link>
            <Link to="/bulk-orders" className={`nav-link text-sm ${location.pathname.startsWith('/bulk-orders') ? 'text-forest-600 font-semibold' : ''}`}>
              Bulk Orders
            </Link>
            {!isAuthenticated && (
              <Link to="/vendor/register" className="nav-link text-sm">
                Sell on GramConnect
              </Link>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {user?.role === 'CUSTOMER' && (
                  <Link to="/cart" className="relative p-2 rounded-xl hover:bg-ivory-200 transition-colors">
                    <ShoppingCart className="h-5 w-5 text-earth-700" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-terracotta-500 text-white text-xs rounded-full h-4.5 w-4.5 flex items-center justify-center min-w-[18px] h-[18px] text-[10px] font-bold px-1">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}
                <Link to="/notifications" className="p-2 rounded-xl hover:bg-ivory-200 transition-colors">
                  <Bell className="h-5 w-5 text-earth-700" />
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-ivory-200 transition-colors"
                  >
                    <div className="w-8 h-8 bg-forest-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {getInitials(user?.name ?? 'U')}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-earth-700 max-w-[100px] truncate">
                      {user?.name}
                    </span>
                    <ChevronDown className="h-4 w-4 text-muted hidden sm:block" />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-lg border border-ivory-200 py-2 z-50">
                      <Link
                        to={getDashboardLink()}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-earth-700 hover:bg-ivory-100 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <LayoutDashboard className="h-4 w-4 text-forest-600" />
                        Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-earth-700 hover:bg-ivory-100 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="h-4 w-4 text-forest-600" />
                        Profile
                      </Link>
                      {user?.role === 'CUSTOMER' && (
                        <Link
                          to="/customer/orders"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-earth-700 hover:bg-ivory-100 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Package className="h-4 w-4 text-forest-600" />
                          My Orders
                        </Link>
                      )}
                      <hr className="my-1 border-ivory-200" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-ivory-200"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-ivory-200 space-y-1">
            <Link to="/marketplace" className="block px-3 py-2 rounded-lg text-sm font-medium text-earth-700 hover:bg-ivory-100" onClick={() => setMobileOpen(false)}>
              Marketplace
            </Link>
            <Link to="/bulk-orders" className="block px-3 py-2 rounded-lg text-sm font-medium text-earth-700 hover:bg-ivory-100" onClick={() => setMobileOpen(false)}>
              Bulk Orders
            </Link>
            {!isAuthenticated && (
              <>
                <Link to="/vendor/register" className="block px-3 py-2 rounded-lg text-sm font-medium text-earth-700 hover:bg-ivory-100" onClick={() => setMobileOpen(false)}>
                  Sell on GramConnect
                </Link>
                <div className="flex gap-2 px-3 pt-2">
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">Login</Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button size="sm" className="w-full">Register</Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
