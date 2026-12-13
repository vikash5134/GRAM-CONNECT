import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Settings, Lock, Store } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'

export default function VendorSettings() {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  const { data: profile } = useQuery({
    queryKey: ['vendor-profile'],
    queryFn: vendorService.getProfile,
  })

  const toggleActiveMutation = useMutation({
    mutationFn: (isActive: boolean) => vendorService.updateProfile({ isActive }),
    onSuccess: (updated) => {
      toast({
        title: updated.isActive ? 'Store is now Open' : 'Store is now Closed',
        variant: 'success',
      })
      qc.invalidateQueries({ queryKey: ['vendor-profile'] })
    },
    onError: (err) => toast({ title: 'Update failed', description: extractApiError(err), variant: 'destructive' }),
  })

  const passwordMutation = useMutation({
    mutationFn: () => vendorService.changePassword(pwdForm.currentPassword, pwdForm.newPassword),
    onSuccess: () => {
      toast({ title: 'Password updated', variant: 'success' })
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    },
    onError: (err) => toast({ title: 'Failed', description: extractApiError(err), variant: 'destructive' }),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-earth-800">Settings</h1>
        <p className="text-sm text-muted mt-0.5">Manage store availability and account security</p>
      </div>

      {/* Store availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Store className="h-4 w-4 text-forest-600" /> Store Availability</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-earth-800">{profile?.storeName || 'Your Store'}</p>
            <p className="text-xs text-muted mt-0.5">
              {profile?.isActive ? 'Customers can currently browse and place orders.' : 'Store is temporarily hidden from new orders.'}
            </p>
          </div>
          <Button
            variant={profile?.isActive ? 'outline' : 'default'}
            loading={toggleActiveMutation.isPending}
            onClick={() => toggleActiveMutation.mutate(!profile?.isActive)}
          >
            {profile?.isActive ? 'Close Store Temporarily' : 'Reopen Store'}
          </Button>
        </CardContent>
      </Card>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Settings className="h-4 w-4 text-forest-600" /> Account Info</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-muted">Owner Name</p>
            <p className="font-medium text-earth-800">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Email</p>
            <p className="font-medium text-earth-800">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Phone</p>
            <p className="font-medium text-earth-800">{user?.phone}</p>
          </div>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Lock className="h-4 w-4 text-forest-600" /> Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (pwdForm.newPassword !== pwdForm.confirmPassword) {
                toast({ title: 'Passwords do not match', variant: 'destructive' })
                return
              }
              passwordMutation.mutate()
            }}
            className="space-y-4 max-w-md"
          >
            <Input
              label="Current Password"
              type="password"
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              required
            />
            <Input
              label="New Password"
              type="password"
              minLength={6}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              minLength={6}
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
              required
            />
            <Button type="submit" loading={passwordMutation.isPending}>Update Password</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
