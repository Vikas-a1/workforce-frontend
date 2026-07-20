import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { employeeApi, reviewApi } from '../../api/client'
import { Badge, Button, Card, PageHeader, Skeleton } from '../../components/ui'
import { useAuth } from '../../contexts/AuthContext'
import { formatCurrency, statusColor } from '../../utils/helpers'

export default function EmployeeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isClient } = useAuth()

  const { data: emp, isLoading } = useQuery({
    queryKey: ['employee-public', id],
    queryFn: async () => (await employeeApi.publicDetail(id)).data,
  })

  const { data: reviews } = useQuery({
    queryKey: ['reviews', id],
    queryFn: async () => (await reviewApi.forEmployee(id)).data,
  })

  const book = (mode = 'single') => {
    if (!isAuthenticated || !isClient) {
      navigate('/register/client', { state: { bookEmployeeId: id } })
      return
    }
    navigate('/client/book', { state: { employeeIds: [id], mode } })
  }

  if (isLoading) return <div className="mx-auto max-w-6xl px-4 py-10"><Skeleton className="h-64" /></div>
  if (!emp) return <div className="mx-auto max-w-6xl px-4 py-10">Employee not found</div>

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader
        title={`${emp.first_name} ${emp.last_name}`}
        subtitle={`${emp.employee_id} · ${emp.city || 'India'}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => book('single')}>Book employee</Button>
            {emp.is_team_leader && (
              <Button variant="secondary" onClick={() => book('team')}>Book entire team</Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge color={statusColor(emp.availability)}>{emp.availability}</Badge>
            {emp.verified && <Badge color="var(--success)">Verified</Badge>}
            <Badge>★ {emp.rating_avg} ({emp.rating_count})</Badge>
            <Badge>{emp.completed_projects} projects</Badge>
          </div>
          <div>
            <h3 className="font-semibold">Skills</h3>
            <div className="mt-2 space-y-2">
              {(emp.skills || []).map((s) => (
                <div key={s.name} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--border)' }}>
                  <span className="font-medium">{s.name}</span>
                  <span style={{ color: 'var(--muted)' }}>{s.level} · {s.experience_years}y</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold">Experience & education</h3>
            <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
              {emp.experience_years} years · {emp.education || 'Not specified'} · Languages: {(emp.languages_known || []).join(', ') || '—'}
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Reviews</h3>
            <div className="mt-2 space-y-2">
              {(reviews || []).length === 0 && <p className="text-sm" style={{ color: 'var(--muted)' }}>No reviews yet</p>}
              {(reviews || []).map((r) => (
                <div key={r.id} className="rounded-xl border p-3 text-sm" style={{ borderColor: 'var(--border)' }}>
                  <p className="font-semibold">{'★'.repeat(r.stars)}</p>
                  <p style={{ color: 'var(--muted)' }}>{r.review || 'No comment'}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold">Pricing</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex justify-between"><span>Hourly</span><span className="mono">{formatCurrency(emp.wages?.hourly)}</span></li>
            <li className="flex justify-between"><span>Daily</span><span className="mono">{formatCurrency(emp.wages?.daily)}</span></li>
            <li className="flex justify-between"><span>Weekly</span><span className="mono">{formatCurrency(emp.wages?.weekly)}</span></li>
            <li className="flex justify-between"><span>Monthly</span><span className="mono">{formatCurrency(emp.wages?.monthly)}</span></li>
            <li className="flex justify-between"><span>Yearly</span><span className="mono">{formatCurrency(emp.wages?.yearly)}</span></li>
          </ul>
          <Button className="mt-6 w-full" onClick={() => book('single')}>Book now</Button>
          <p className="mt-3 text-xs" style={{ color: 'var(--muted)' }}>
            Guests can view profiles. Booking requires <Link to="/register/client" className="underline">client registration</Link>.
          </p>
        </Card>
      </div>
    </div>
  )
}
