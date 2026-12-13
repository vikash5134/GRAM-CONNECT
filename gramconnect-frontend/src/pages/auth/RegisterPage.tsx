import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Mail, Lock, User, Phone, ChevronDown } from 'lucide-react'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'
import type { UserRole } from '@/types'

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Must have an uppercase letter').regex(/[0-9]/, 'Must have a number'),
  confirmPassword: z.string(),
  role: z.enum(['CUSTOMER', 'VENDOR', 'DELIVERY_PARTNER'] as const),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })

type RegisterForm = z.infer<typeof registerSchema>

const ROLE_OPTIONS = [
  { value: 'CUSTOMER', label: 'Customer', desc: 'Shop from local vendors' },
  { value: 'VENDOR', label: 'Vendor / Seller', desc: 'Sell your products digitally' },
  { value: 'DELIVERY_PARTNER', label: 'Delivery Partner', desc: 'Deliver orders locally' },
]

export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false)
  const { setAuth, setLoading, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'CUSTOMER' },
  })

  const selectedRole = watch('role')

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true)
    try {
      const { confirmPassword, ...payload } = data
      const result = await authService.register(payload)
      setAuth(result.user, result.tokens)
      toast({ title: 'Account created!', description: `Welcome to GramConnect, ${result.user.name}!`, variant: 'success' })

      const roleRedirect: Record<UserRole, string> = {
        CUSTOMER: '/customer/home',
        VENDOR: '/vendor/dashboard',
        DELIVERY_PARTNER: '/delivery/dashboard',
        ADMIN: '/admin/dashboard',
      }
      navigate(roleRedirect[result.user.role])
    } catch (err) {
      toast({ title: 'Registration failed', description: extractApiError(err), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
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
          <h1 className="text-2xl font-bold text-earth-800 mt-6">Create your account</h1>
          <p className="text-muted text-sm mt-1">Join thousands of village businesses and customers</p>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-ivory-200 p-8">
          {/* Role selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-earth-700 mb-2">I want to join as</label>
            <div className="grid grid-cols-3 gap-3">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue('role', opt.value as RegisterForm['role'])}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    selectedRole === opt.value
                      ? 'border-forest-500 bg-forest-50'
                      : 'border-ivory-300 hover:border-forest-300'
                  }`}
                >
                  <p className={`text-xs font-semibold ${selectedRole === opt.value ? 'text-forest-700' : 'text-earth-700'}`}>
                    {opt.label}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
            {errors.role && <p className="mt-1 text-xs text-red-500">{errors.role.message}</p>}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full name"
              placeholder="Murugan Selvam"
              leftIcon={<User className="h-4 w-4" />}
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Mobile number"
              type="tel"
              placeholder="9876543210"
              leftIcon={<Phone className="h-4 w-4" />}
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              placeholder="Min 8 characters"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              hint="Must have uppercase, number, min 8 chars"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirm password"
              type={showPass ? 'text' : 'password'}
              placeholder="Repeat your password"
              leftIcon={<Lock className="h-4 w-4" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button type="submit" className="w-full mt-2" size="lg" loading={isLoading}>
              Create Account
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-muted mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-forest-600 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
