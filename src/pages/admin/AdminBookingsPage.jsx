import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { bookingApi } from '../../api/client'
import { Badge, Button, PageHeader, Table } from '../../components/ui'
import { formatCurrency, getErrorMessage, statusColor } from '../../utils/helpers'

export default function AdminBookingsPage() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: async () => (await bookingApi.list({ page_size: 50 })).data,
  })
  const mutate = useMutation({
    mutationFn: ({ id, action }) => bookingApi[action](id),
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['admin-bookings'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="All bookings" />
      <Table
        columns={[
          { key: 'booking_code', label: 'Code' },
          { key: 'mode', label: 'Mode' },
          { key: 'booking_type', label: 'Type' },
          { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
          { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                <Button className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'accept' })}>Accept</Button>
                <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'start' })}>Start</Button>
                <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'complete' })}>Complete</Button>
                <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'cancel' })}>Cancel</Button>
              </div>
            ),
          },
        ]}
        rows={data?.items || []}
      />
    </div>
  )
}
