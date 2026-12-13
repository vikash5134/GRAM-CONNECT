import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { VendorSidebar } from '@/components/layout/VendorSidebar'
import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { Toaster } from '@/components/ui/toaster'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { Skeleton } from '@/components/ui/skeleton'

// Lazy load pages
const LandingPage = lazy(() => import('@/pages/LandingPage'))
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))
const MarketplacePage = lazy(() => import('@/pages/marketplace/MarketplacePage'))
const CartPage = lazy(() => import('@/pages/customer/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/customer/CheckoutPage'))
const OrdersPage = lazy(() => import('@/pages/customer/OrdersPage'))
const OrderDetailPage = lazy(() => import('@/pages/customer/OrderDetailPage'))
const VendorDashboard = lazy(() => import('@/pages/vendor/VendorDashboard'))
const VendorStoreProfile = lazy(() => import('@/pages/vendor/VendorStoreProfile'))
const VendorProducts = lazy(() => import('@/pages/vendor/VendorProducts'))
const AddEditProduct = lazy(() => import('@/pages/vendor/AddEditProduct'))
const VendorOrders = lazy(() => import('@/pages/vendor/VendorOrders'))
const VendorInventory = lazy(() => import('@/pages/vendor/VendorInventory'))
const VendorAnalytics = lazy(() => import('@/pages/vendor/VendorAnalytics'))
const VendorCredit = lazy(() => import('@/pages/vendor/VendorCredit'))
const VendorCustomers = lazy(() => import('@/pages/vendor/VendorCustomers'))
const VendorDeliveries = lazy(() => import('@/pages/vendor/VendorDeliveries'))
const VendorBulkOrders = lazy(() => import('@/pages/vendor/VendorBulkOrders'))
const VendorNotifications = lazy(() => import('@/pages/vendor/VendorNotifications'))
const VendorSettings = lazy(() => import('@/pages/vendor/VendorSettings'))
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'))

function PageLoader() {
  return (
    <div className="min-h-screen bg-ivory-100 p-8">
      <div className="max-w-7xl mx-auto space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  )
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  )
}

function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          <VendorSidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </>
  )
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </>
  )
}

function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
          <Route path="/marketplace" element={<PublicLayout><MarketplacePage /></PublicLayout>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/vendor/register" element={<RegisterPage />} />
          <Route path="/delivery/register" element={<RegisterPage />} />

          {/* Customer */}
          <Route path="/customer/home" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <CustomerLayout><MarketplacePage /></CustomerLayout>
            </ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <CustomerLayout><CartPage /></CustomerLayout>
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <CustomerLayout><CheckoutPage /></CustomerLayout>
            </ProtectedRoute>
          } />
          <Route path="/customer/orders" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <CustomerLayout><OrdersPage /></CustomerLayout>
            </ProtectedRoute>
          } />
          <Route path="/customer/orders/:id" element={
            <ProtectedRoute roles={['CUSTOMER']}>
              <CustomerLayout><OrderDetailPage /></CustomerLayout>
            </ProtectedRoute>
          } />

          {/* Vendor */}
          <Route path="/vendor/dashboard" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorDashboard /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/store" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorStoreProfile /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/products" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorProducts /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/products/new" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><AddEditProduct /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/products/:id/edit" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><AddEditProduct /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/orders" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorOrders /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/inventory" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorInventory /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/analytics" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorAnalytics /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/credit" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorCredit /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/customers" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorCustomers /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/deliveries" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorDeliveries /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/bulk-orders" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorBulkOrders /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/notifications" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorNotifications /></VendorLayout>
            </ProtectedRoute>
          } />
          <Route path="/vendor/settings" element={
            <ProtectedRoute roles={['VENDOR']}>
              <VendorLayout><VendorSettings /></VendorLayout>
            </ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminLayout><AdminDashboard /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toaster />
    </BrowserRouter>
  )
}
