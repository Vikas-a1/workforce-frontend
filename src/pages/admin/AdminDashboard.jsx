import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line,
} from 'recharts'
import { FiUsers, FiBriefcase, FiCalendar, FiDollarSign } from 'react-icons/fi'
import { adminApi } from '../../api/client'
import { Badge, Card, PageHeader, Skeleton, StatCard, Table } from '../../components/ui'
import { formatCurrency, statusColor } from '../../utils/helpers'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await adminApi.analytics()).data,
  })

  if (isLoading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}</div>

  return (
    <div>
      <PageHeader title="Admin overview" subtitle="Workforce analytics and operations" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Employees" value={data.total_employees} icon={FiUsers} />
        <StatCard label="Clients" value={data.total_clients} icon={FiBriefcase} />
        <StatCard label="Bookings" value={data.total_bookings} icon={FiCalendar} />
        <StatCard label="Revenue" value={formatCurrency(data.revenue)} icon={FiDollarSign} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending jobs" value={data.pending_jobs} />
        <StatCard label="Completed jobs" value={data.completed_jobs} />
        <StatCard label="Active employees" value={data.active_employees} />
        <StatCard label="Pending approvals" value={data.pending_approvals} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Revenue by month</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenue_by_month || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} />
                <YAxis stroke="var(--muted)" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="var(--accent)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="mb-4 font-semibold">Monthly hiring / bookings</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.bookings_by_month || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} />
                <YAxis stroke="var(--muted)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Skill distribution</h3>
          <div className="space-y-2">
            {(data.skill_distribution || []).map((s) => (
              <div key={s.skill} className="flex items-center justify-between text-sm">
                <span>{s.skill}</span>
                <span className="mono font-semibold">{s.count}</span>
              </div>
            ))}
            {!data.skill_distribution?.length && <p className="text-sm" style={{ color: 'var(--muted)' }}>No skills yet</p>}
          </div>
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">Recent bookings</h3>
            <Link to="/admin/bookings" className="text-sm underline">View all</Link>
          </div>
          <Table
            columns={[
              { key: 'booking_code', label: 'Code' },
              { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
              { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
            ]}
            rows={data.recent_bookings || []}
          />
        </Card>
      </div>
    </div>
  )
}
