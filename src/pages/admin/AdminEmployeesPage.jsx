import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { employeeApi } from '../../api/client'
import { Badge, Button, Card, Input, PageHeader, Table } from '../../components/ui'
import { formatCurrency, getErrorMessage, statusColor } from '../../utils/helpers'

export default function AdminEmployeesPage() {
  const [q, setQ] = useState('')
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-employees', q],
    queryFn: async () => (await employeeApi.list({ q: q || undefined, page_size: 50 })).data,
  })

  const mutate = useMutation({
    mutationFn: async ({ id, action, payload }) => {
      if (action === 'approve') return employeeApi.approve(id)
      if (action === 'suspend') return employeeApi.suspend(id)
      if (action === 'block') return employeeApi.block(id)
      if (action === 'delete') return employeeApi.remove(id)
      if (action === 'wages') return employeeApi.updateWages(id, payload)
      if (action === 'reset') return employeeApi.resetPassword(id, payload)
    },
    onSuccess: () => {
      toast.success('Updated')
      qc.invalidateQueries({ queryKey: ['admin-employees'] })
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="Employee management" subtitle="Approve, suspend, block, pricing, reset password" />
      <Card className="mb-4 flex flex-wrap gap-2">
        <Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
      </Card>
      <Table
        columns={[
          { key: 'employee_id', label: 'ID', render: (r) => <span className="mono text-xs">{r.employee_id}</span> },
          { key: 'name', label: 'Name', render: (r) => `${r.first_name} ${r.last_name}` },
          { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
          { key: 'city', label: 'City' },
          { key: 'wages', label: 'Daily', render: (r) => formatCurrency(r.wages?.daily) },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                <Button className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'approve' })}>Approve</Button>
                <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'suspend' })}>Suspend</Button>
                <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'block' })}>Block</Button>
                <Button
                  variant="ghost"
                  className="!px-2 !py-1 text-xs"
                  onClick={() => {
                    const daily = prompt('Set daily wage', r.wages?.daily || 800)
                    if (daily != null) mutate.mutate({ id: r.id, action: 'wages', payload: { daily: Number(daily) } })
                  }}
                >
                  Wage
                </Button>
                <Button
                  variant="ghost"
                  className="!px-2 !py-1 text-xs"
                  onClick={() => {
                    const pw = prompt('New password', '1234')
                    if (pw) mutate.mutate({ id: r.id, action: 'reset', payload: pw })
                  }}
                >
                  Reset PW
                </Button>
                <Button variant="ghost" className="!px-2 !py-1 text-xs text-red-600" onClick={() => mutate.mutate({ id: r.id, action: 'delete' })}>Delete</Button>
              </div>
            ),
          },
        ]}
        rows={data?.items || []}
        empty={isLoading ? <p>Loading…</p> : undefined}
      />
    </div>
  )
}
