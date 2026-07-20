import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { bookingApi, clientApi } from '../../api/client'
import { Badge, Button, Card, PageHeader, StatCard, Table } from '../../components/ui'
import { formatCurrency, statusColor } from '../../utils/helpers'

export default function ClientDashboard() {
  const { data: me } = useQuery({ queryKey: ['client-me'], queryFn: async () => (await clientApi.me()).data })
  const { data: bookings } = useQuery({ queryKey: ['client-bookings'], queryFn: async () => (await bookingApi.mine({ page_size: 20 })).data })
  const items = bookings?.items || []

  return (
    <div>
      <PageHeader
        title={`Welcome, ${me?.owner_name || 'Client'}`}
        subtitle={me?.company_name}
        actions={<Button as={Link} to="/client/browse">Browse employees</Button>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total bookings" value={items.length} />
        <StatCard label="Active" value={items.filter((b) => !['completed','cancelled','rejected'].includes(b.status)).length} />
        <StatCard label="Spend" value={formatCurrency(items.reduce((s, b) => s + (b.total_amount || 0), 0))} />
      </div>
      <Card className="mt-6">
        <h3 className="mb-3 font-semibold">Recent bookings</h3>
        <Table
          columns={[
            { key: 'booking_code', label: 'Code' },
            { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
            { key: 'booking_type', label: 'Type' },
            { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
          ]}
          rows={items.slice(0, 5)}
        />
      </Card>
    </div>
  )
}
