import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Store, MapPin, Phone, Clock, Truck, CheckCircle2, Star, Package } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'

export default function VendorStoreProfile() {
  const qc = useQueryClient()
  const { data: profile, isLoading } = useQuery({
    queryKey: ['vendor-profile'],
    queryFn: vendorService.getProfile,
  })

  const [form, setForm] = useState({
    storeName: '',
    description: '',
    villageName: '',
    district: '',
    phone: '',
    openingTime: '08:00',
    closingTime: '21:00',
    deliveryRadius: 5,
  })

  useEffect(() => {
    if (profile) {
      setForm({
        storeName: profile.storeName ?? '',
        description: profile.description ?? '',
        villageName: profile.villageName ?? '',
        district: profile.district ?? '',
        phone: profile.phone ?? '',
        openingTime: profile.openingTime ?? '08:00',
        closingTime: profile.closingTime ?? '21:00',
        deliveryRadius: profile.deliveryRadius ?? 5,
      })
    }
  }, [profile])

  const updateMutation = useMutation({
    mutationFn: () => vendorService.updateProfile(form),
    onSuccess: () => {
      toast({ title: 'Store profile updated', variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-profile'] })
    },
    onError: (err) => toast({ title: 'Update failed', description: extractApiError(err), variant: 'destructive' }),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Store Profile</h1>
          <p className="text-sm text-muted mt-0.5">Manage your village store details, timings, and delivery area</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={profile?.isVerified ? 'success' : 'warning'}>
            {profile?.isVerified ? 'Verified Store' : 'Pending Verification'}
          </Badge>
          <Badge variant={profile?.isActive ? 'default' : 'error'}>
            {profile?.isActive ? 'Open' : 'Closed'}
          </Badge>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Store className="h-5 w-5 text-forest-600" />
            <div>
              <p className="text-xs text-muted">Total Products</p>
              <p className="font-bold text-earth-800">{profile?.totalProducts ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Star className="h-5 w-5 text-gold-400" />
            <div>
              <p className="text-xs text-muted">Store Rating</p>
              <p className="font-bold text-earth-800">{Number(profile?.rating ?? 0).toFixed(1)} ({profile?.reviewCount ?? 0})</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <MapPin className="h-5 w-5 text-terracotta-500" />
            <div>
              <p className="text-xs text-muted">Village</p>
              <p className="font-bold text-earth-800">{profile?.villageName || 'Not set'}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Truck className="h-5 w-5 text-forest-600" />
            <div>
              <p className="text-xs text-muted">Delivery Radius</p>
              <p className="font-bold text-earth-800">{profile?.deliveryRadius ?? 5} km</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-4 w-4 text-forest-600" /> Business Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              updateMutation.mutate()
            }}
            className="space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Store Name"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">Store Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what your store sells..."
                className="input-base"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Village Name"
                value={form.villageName}
                onChange={(e) => setForm({ ...form, villageName: e.target.value })}
                required
              />
              <Input
                label="District"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                required
              />
              <Input
                label="Delivery Radius (km)"
                type="number"
                min={1}
                max={100}
                value={form.deliveryRadius}
                onChange={(e) => setForm({ ...form, deliveryRadius: Number(e.target.value) || 1 })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Opening Time"
                type="time"
                value={form.openingTime}
                onChange={(e) => setForm({ ...form, openingTime: e.target.value })}
              />
              <Input
                label="Closing Time"
                type="time"
                value={form.closingTime}
                onChange={(e) => setForm({ ...form, closingTime: e.target.value })}
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" loading={updateMutation.isPending}>
                <CheckCircle2 className="h-4 w-4 mr-1.5" /> Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
