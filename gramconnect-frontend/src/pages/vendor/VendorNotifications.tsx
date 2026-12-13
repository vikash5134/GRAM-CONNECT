import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Check, CheckCheck } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/useToast'
import { formatRelativeTime } from '@/lib/utils'

export default function VendorNotifications() {
  const qc = useQueryClient()
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['vendor-notifications'],
    queryFn: vendorService.getNotifications,
  })

  const markReadMutation = useMutation({
    mutationFn: (id: string) => vendorService.markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendor-notifications'] }),
  })

  const markAllMutation = useMutation({
    mutationFn: vendorService.markAllNotificationsRead,
    onSuccess: () => {
      toast({ title: 'All notifications marked as read', variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-notifications'] })
    },
  })

  const unreadCount = (notifications ?? []).filter((n) => !n.isRead).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-earth-800">Notifications</h1>
          <p className="text-sm text-muted mt-0.5">{unreadCount} unread alert(s)</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" loading={markAllMutation.isPending} onClick={() => markAllMutation.mutate()}>
            <CheckCheck className="h-4 w-4 mr-1.5" /> Mark all as read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
        </div>
      ) : !notifications || notifications.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Bell className="h-12 w-12 text-sage-300 mx-auto mb-3" />
            <h3 className="font-semibold text-earth-800 mb-1">All caught up</h3>
            <p className="text-sm text-muted">New order alerts and low-stock warnings will show up here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className={n.isRead ? 'opacity-80' : 'border-forest-300'}>
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={n.isRead ? 'secondary' : 'default'}>{n.type}</Badge>
                    <h3 className="font-semibold text-sm text-earth-800">{n.title}</h3>
                  </div>
                  <p className="text-sm text-earth-700 mt-1">{n.message}</p>
                  <p className="text-xs text-muted mt-1">{formatRelativeTime(n.createdAt)}</p>
                </div>
                {!n.isRead && (
                  <Button variant="ghost" size="sm" onClick={() => markReadMutation.mutate(n.id)}>
                    <Check className="h-4 w-4 mr-1" /> Read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
