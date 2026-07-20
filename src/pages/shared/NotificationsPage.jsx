import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/client'
import { Button, Card, PageHeader } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function NotificationsPage() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await notificationApi.list()).data,
  })
  const mutate = useMutation({
    mutationFn: (id) => notificationApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="Notifications" subtitle="In-app alerts (email/SMS/WhatsApp stubbed)" />
      <div className="space-y-3">
        {(data || []).map((n) => (
          <Card key={n.id} className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{n.title}</p>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>{n.message}</p>
              <p className="mt-1 text-xs mono" style={{ color: 'var(--muted)' }}>{n.channel} · {new Date(n.created_at).toLocaleString()}</p>
            </div>
            {!n.read && <Button variant="secondary" className="text-xs" onClick={() => mutate.mutate(n.id)}>Mark read</Button>}
          </Card>
        ))}
        {!data?.length && <Card>No notifications yet</Card>}
      </div>
    </div>
  )
}

export function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" subtitle="System defaults" />
      <Card>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Default admin is seeded on startup and cannot be deleted. JWT secrets and CORS are configured via environment variables.
        </p>
      </Card>
    </div>
  )
}
