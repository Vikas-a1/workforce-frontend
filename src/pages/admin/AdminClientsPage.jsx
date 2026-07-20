import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { clientApi } from '../../api/client'
import { Badge, Button, PageHeader, Table } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function AdminClientsPage() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['admin-clients'],
    queryFn: async () => (await clientApi.list({ page_size: 50 })).data,
  })
  const mutate = useMutation({
    mutationFn: async ({ id, action }) => {
      if (action === 'block') return clientApi.block(id)
      if (action === 'unblock') return clientApi.unblock(id)
      if (action === 'delete') return clientApi.remove(id)
    },
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['admin-clients'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="Client management" />
      <Table
        columns={[
          { key: 'company_name', label: 'Company' },
          { key: 'owner_name', label: 'Owner' },
          { key: 'mobile', label: 'Mobile' },
          { key: 'email', label: 'Email' },
          { key: 'blocked', label: 'Status', render: (r) => <Badge color={r.blocked ? 'var(--danger)' : 'var(--success)'}>{r.blocked ? 'Blocked' : 'Active'}</Badge> },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex gap-1">
                {r.blocked ? (
                  <Button className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'unblock' })}>Unblock</Button>
                ) : (
                  <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'block' })}>Block</Button>
                )}
                <Button variant="ghost" className="!px-2 !py-1 text-xs text-red-600" onClick={() => mutate.mutate({ id: r.id, action: 'delete' })}>Delete</Button>
              </div>
            ),
          },
        ]}
        rows={data?.items || []}
      />
    </div>
  )
}
