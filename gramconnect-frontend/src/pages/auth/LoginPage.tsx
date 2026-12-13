import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false)
  const { setAuth, setLoading, isLoading } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname ?? null

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    try {
      const result = await authService.login(data)
      setAuth(result.user, result.tokens)
      toast({ title: 'Welcome back!', description: `Logged in as ${result.user.name}`, variant: 'success' })

      // Navigate based on role or previous location
      if (from) {
        navigate(from, { replace: true })
        return
      }
      const roleRedirect: Record<string, string> = {
        CUSTOMER: '/customer/home',
        VENDOR: '/vendor/dashboard',
        DELIVERY_PARTNER: '/delivery/dashboard',
        ADMIN: '/admin/dashboard',
      }
      navigate(roleRedirect[result.user.role] ?? '/')
    } catch (err) {
      toast({ title: 'Login failed', description: extractApiError(err), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 justify-center">
            <div className="w-10 h-10 bg-forest-600 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9,22 9,12 15,12 15,22"/>
              </svg>
            </div>
            <div>
              <span className="text-xl font-bold text-forest-700">Gram</span>
              <span className="text-xl font-bold text-terracotta-500">Connect</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-earth-800 mt-6">Welcome back</h1>
          <p className="text-muted text-sm mt-1">Sign in to your GramConnect account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-ivory-200 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              placeholder="Enter your password"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPass(!showPass)} className="p-0.5">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-forest-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 p-4 bg-forest-50 rounded-xl border border-forest-100">
            <p className="text-xs font-medium text-forest-700 mb-2">Demo credentials:</p>
            <div className="space-y-1 text-xs text-muted font-mono">
              <p>Customer: customer@demo.com / Demo@123</p>
              <p>Vendor: vendor@demo.com / Demo@123</p>
              <p>Admin: admin@demo.com / Demo@123</p>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-muted mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-forest-600 font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
