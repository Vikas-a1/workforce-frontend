import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { employeeApi } from '../../api/client'
import { Button, Card, EmployeeCard, Input, PageHeader, Select, Skeleton } from '../../components/ui'
import { useAuth } from '../../contexts/AuthContext'
import { SKILL_SUGGESTIONS } from '../../utils/helpers'

export default function EmployeeListingPage() {
  const [params, setParams] = useSearchParams()
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    skill: params.get('skill') || '',
    city: '',
    availability: '',
    gender: '',
    min_experience: '',
    max_price_daily: '',
    min_rating: '',
    verified: '',
  })
  const [page, setPage] = useState(1)
  const navigate = useNavigate()
  const { isAuthenticated, isClient } = useAuth()

  const queryParams = useMemo(() => {
    const p = { page, page_size: 12 }
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) p[k] = v
    })
    return p
  }, [filters, page])

  const { data, isLoading } = useQuery({
    queryKey: ['employees-public', queryParams],
    queryFn: async () => (await employeeApi.publicList(queryParams)).data,
  })

  const onBook = (emp) => {
    if (!isAuthenticated || !isClient) {
      navigate('/register/client', { state: { bookEmployeeId: emp.id } })
      return
    }
    navigate('/client/book', { state: { employeeIds: [emp.id] } })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title="Find employees" subtitle="Search and filter skilled workforce. Booking requires a client account." />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit space-y-3">
          <Input label="Search" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
          <Select label="Skill" value={filters.skill} onChange={(e) => setFilters({ ...filters, skill: e.target.value })}>
            <option value="">Any</option>
            {SKILL_SUGGESTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Input label="City" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
          <Select label="Availability" value={filters.availability} onChange={(e) => setFilters({ ...filters, availability: e.target.value })}>
            <option value="">Any</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="booked">Booked</option>
          </Select>
          <Select label="Gender" value={filters.gender} onChange={(e) => setFilters({ ...filters, gender: e.target.value })}>
            <option value="">Any</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </Select>
          <Input label="Min experience (yrs)" type="number" value={filters.min_experience} onChange={(e) => setFilters({ ...filters, min_experience: e.target.value })} />
          <Input label="Max daily wage" type="number" value={filters.max_price_daily} onChange={(e) => setFilters({ ...filters, max_price_daily: e.target.value })} />
          <Input label="Min rating" type="number" step="0.1" value={filters.min_rating} onChange={(e) => setFilters({ ...filters, min_rating: e.target.value })} />
          <Select label="Verified" value={filters.verified} onChange={(e) => setFilters({ ...filters, verified: e.target.value })}>
            <option value="">Any</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </Select>
          <Button onClick={() => { setPage(1); setParams(filters.q ? { q: filters.q } : {}) }}>Apply filters</Button>
        </Card>

        <div>
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-48" />)}</div>
          ) : (
            <>
              <p className="mb-4 text-sm" style={{ color: 'var(--muted)' }}>{data?.total || 0} results</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {(data?.items || []).map((emp) => (
                  <EmployeeCard key={emp.id} employee={emp} onBook={onBook} />
                ))}
              </div>
              <div className="mt-6 flex justify-center gap-2">
                <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
                <span className="btn btn-ghost">{page}</span>
                <Button variant="secondary" disabled={(data?.items?.length || 0) < 12} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
