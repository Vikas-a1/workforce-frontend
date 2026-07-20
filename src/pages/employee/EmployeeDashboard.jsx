import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { bookingApi, employeeApi } from '../../api/client'
import { Badge, Button, Card, PageHeader, StatCard, Table } from '../../components/ui'
import { formatCurrency, statusColor } from '../../utils/helpers'

export default function EmployeeDashboard() {
  const { data: me } = useQuery({ queryKey: ['emp-me'], queryFn: async () => (await employeeApi.me()).data })
  const { data: jobs } = useQuery({ queryKey: ['emp-jobs'], queryFn: async () => (await bookingApi.mine({ page_size: 10 })).data })

  const items = jobs?.items || []
  const upcoming = items.filter((b) => ['pending', 'accepted', 'assigned'].includes(b.status))
  const current = items.filter((b) => b.status === 'started')
  const completed = items.filter((b) => b.status === 'completed')
  const earnings = completed.reduce((s, b) => s + (b.total_amount || 0), 0)

  return (
    <div>
      <PageHeader
        title={`Hello, ${me?.first_name || 'Employee'}`}
        subtitle={me?.is_team_leader ? 'Team Leader dashboard' : 'Employee dashboard'}
        actions={<Button as={Link} to="/employee/team" variant="secondary">Manage team</Button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Upcoming" value={upcoming.length} />
        <StatCard label="Current" value={current.length} />
        <StatCard label="Completed" value={completed.length} />
        <StatCard label="Earnings (jobs)" value={formatCurrency(earnings)} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase" style={{ color: 'var(--muted)' }}>Status</p>
          <p className="mt-2"><Badge color={statusColor(me?.status)}>{me?.status}</Badge> <Badge color={statusColor(me?.availability)}>{me?.availability}</Badge></p>
          <p className="mt-3 text-sm mono">{me?.employee_id}</p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Rating ★ {me?.rating_avg || 0}</p>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="mb-3 font-semibold">Recent jobs</h3>
          <Table
            columns={[
              { key: 'booking_code', label: 'Code' },
              { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
              { key: 'start_date', label: 'Start' },
              { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
            ]}
            rows={items.slice(0, 5)}
          />
        </Card>
      </div>
    </div>
  )
}
