import { useQuery } from '@tanstack/react-query'
import { bookingApi, clientApi } from '../../api/client'
import { Card, PageHeader, Table } from '../../components/ui'
import { formatCurrency } from '../../utils/helpers'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Button, Input, TextArea } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function ClientInvoicesPage() {
  const { data } = useQuery({
    queryKey: ['client-invoices'],
    queryFn: async () => (await bookingApi.mine({ page_size: 50 })).data,
  })
  const invoices = (data?.items || []).filter((b) => ['completed', 'started', 'accepted', 'assigned'].includes(b.status))

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Derived from bookings" />
      <Table
        columns={[
          { key: 'booking_code', label: 'Invoice #' },
          { key: 'status', label: 'Status' },
          { key: 'start_date', label: 'Period start' },
          { key: 'end_date', label: 'Period end' },
          { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
        ]}
        rows={invoices}
      />
    </div>
  )
}

export function ClientProfilePage() {
  const qc = useQueryClient()
  const { data: me } = useQuery({ queryKey: ['client-me'], queryFn: async () => (await clientApi.me()).data })
  const mutate = useMutation({
    mutationFn: (payload) => clientApi.updateMe(payload),
    onSuccess: () => { toast.success('Saved'); qc.invalidateQueries({ queryKey: ['client-me'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  if (!me) return null
  return (
    <div>
      <PageHeader title="Company profile" />
      <Card className="space-y-3">
        <Input label="Company" defaultValue={me.company_name} onBlur={(e) => mutate.mutate({ company_name: e.target.value })} />
        <Input label="Owner" defaultValue={me.owner_name} onBlur={(e) => mutate.mutate({ owner_name: e.target.value })} />
        <Input label="GST" defaultValue={me.gst || ''} onBlur={(e) => mutate.mutate({ gst: e.target.value })} />
        <TextArea label="Address" defaultValue={me.address || ''} onBlur={(e) => mutate.mutate({ address: e.target.value })} />
        <p className="text-sm" style={{ color: 'var(--muted)' }}>{me.email} · {me.mobile}</p>
        <Button onClick={() => toast.success('Profile up to date')}>Done</Button>
      </Card>
    </div>
  )
}
