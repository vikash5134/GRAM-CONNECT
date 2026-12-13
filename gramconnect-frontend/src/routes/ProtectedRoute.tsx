import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { UserRole } from '@/types'

interface ProtectedRouteProps {
  children: React.ReactNode
  roles?: UserRole[]
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && user && !roles.includes(user.role)) {
    // Redirect to appropriate dashboard
    const dashboardMap: Record<UserRole, string> = {
      CUSTOMER: '/customer/home',
      VENDOR: '/vendor/dashboard',
      DELIVERY_PARTNER: '/delivery/dashboard',
      ADMIN: '/admin/dashboard',
    }
    return <Navigate to={dashboardMap[user.role]} replace />
  }

  return <>{children}</>
}
