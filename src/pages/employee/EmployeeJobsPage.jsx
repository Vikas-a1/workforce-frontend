import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { bookingApi } from '../../api/client'
import { Badge, Button, PageHeader, Table } from '../../components/ui'
import { formatCurrency, getErrorMessage, statusColor } from '../../utils/helpers'

export default function EmployeeJobsPage() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['emp-jobs-full'],
    queryFn: async () => (await bookingApi.mine({ page_size: 50 })).data,
  })
  const mutate = useMutation({
    mutationFn: ({ id, action }) => bookingApi[action](id),
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['emp-jobs-full'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="Jobs" subtitle="Upcoming, current, and completed work" />
      <Table
        columns={[
          { key: 'booking_code', label: 'Code' },
          { key: 'booking_type', label: 'Type' },
          { key: 'work_location', label: 'Location' },
          { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
          { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                {r.status === 'pending' && (
                  <>
                    <Button className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'accept' })}>Accept</Button>
                    <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'reject' })}>Reject</Button>
                  </>
                )}
                {['accepted', 'assigned'].includes(r.status) && (
                  <Button className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'start' })}>Start</Button>
                )}
                {r.status === 'started' && (
                  <Button className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'complete' })}>Complete</Button>
                )}
              </div>
            ),
          },
        ]}
        rows={data?.items || []}
      />
    </div>
  )
}
