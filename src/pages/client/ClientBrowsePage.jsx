import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { employeeApi } from '../../api/client'
import { Button, Card, EmployeeCard, Input, PageHeader, Skeleton } from '../../components/ui'

export default function ClientBrowsePage() {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState([])
  const navigate = useNavigate()
  const { data, isLoading } = useQuery({
    queryKey: ['client-browse', q],
    queryFn: async () => (await employeeApi.publicList({ q: q || undefined, page_size: 24 })).data,
  })

  const toggle = (id) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  return (
    <div>
      <PageHeader
        title="Browse employees"
        subtitle="Select one or many, then book"
        actions={
          <Button disabled={!selected.length} onClick={() => navigate('/client/book', { state: { employeeIds: selected, mode: selected.length > 1 ? 'multiple' : 'single' } })}>
            Book selected ({selected.length})
          </Button>
        }
      />
      <Card className="mb-4">
        <Input placeholder="Search skill, name, city…" value={q} onChange={(e) => setQ(e.target.value)} />
      </Card>
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-48" />)}</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.items || []).map((emp) => (
            <div key={emp.id} className="relative">
              <label className="absolute right-3 top-3 z-10 flex items-center gap-2 rounded-lg bg-white/90 px-2 py-1 text-xs font-semibold shadow dark:bg-black/50">
                <input type="checkbox" checked={selected.includes(emp.id)} onChange={() => toggle(emp.id)} />
                Select
              </label>
              <EmployeeCard employee={emp} onBook={(e) => navigate('/client/book', { state: { employeeIds: [e.id], mode: 'single' } })} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
