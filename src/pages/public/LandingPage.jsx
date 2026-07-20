import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { FiSearch, FiUsers, FiCheckCircle, FiStar } from 'react-icons/fi'
import { employeeApi } from '../../api/client'
import { Button, Card, EmployeeCard, Skeleton, StatCard } from '../../components/ui'
import { SKILL_SUGGESTIONS } from '../../utils/helpers'
import { useAuth } from '../../contexts/AuthContext'

export default function LandingPage() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const { isAuthenticated, isClient } = useAuth()

  const { data, isLoading } = useQuery({
    queryKey: ['featured-employees'],
    queryFn: async () => (await employeeApi.publicList({ page_size: 6, min_rating: 0 })).data,
  })

  const onBook = (emp) => {
    if (!isAuthenticated || !isClient) {
      navigate('/register/client', { state: { bookEmployeeId: emp.id } })
      return
    }
    navigate('/client/book', { state: { employeeIds: [emp.id] } })
  }

  return (
    <div>
      <section className="hero-bg">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>WorkForce</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
              Hire skilled people.<br />Build stronger teams.
            </h1>
            <p className="mt-4 max-w-md text-base" style={{ color: 'var(--muted)' }}>
              Browse verified workers, filter by skill and location, and book hourly to yearly — without the hiring chaos.
            </p>
            <form
              className="mt-8 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault()
                navigate(`/employees?q=${encodeURIComponent(q)}`)
              }}
            >
              <div className="relative flex-1">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
                <input
                  className="input pl-10"
                  placeholder="Search electricians, drivers, developers…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <Button type="submit">Search employees</Button>
            </form>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="card relative overflow-hidden p-0"
          >
            <div
              className="aspect-[4/3] w-full"
              style={{
                background:
                  'linear-gradient(145deg, #0f766e 0%, #0e7490 45%, #1e3a5f 100%)',
              }}
            />
            <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
              <p className="text-sm opacity-80">Trusted workforce platform</p>
              <p className="text-2xl font-bold">Single hire · Team · Multi-skill crews</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Skilled categories" value="50+" icon={FiCheckCircle} />
          <StatCard label="Flexible booking" value="Hourly→Yearly" icon={FiUsers} />
          <StatCard label="Rated talent" value="★ Reviews" icon={FiStar} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="text-2xl font-bold">Popular skills</h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>Jump into high-demand categories</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {SKILL_SUGGESTIONS.slice(0, 16).map((s) => (
            <Link
              key={s}
              to={`/employees?skill=${encodeURIComponent(s)}`}
              className="rounded-full border px-3 py-1.5 text-sm font-medium transition hover:-translate-y-0.5"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
            >
              {s}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold">Featured employees</h2>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>Top workers ready to book</p>
          </div>
          <Button as={Link} to="/employees" variant="secondary">View all</Button>
        </div>
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.items || []).map((emp) => (
              <EmployeeCard key={emp.id} employee={emp} onBook={onBook} />
            ))}
          </div>
        )}
        {!isLoading && !data?.items?.length && (
          <Card className="py-10 text-center">
            <p className="font-semibold">No active employees yet</p>
            <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
              Register as an employee, then ask admin to approve your profile.
            </p>
            <Button as={Link} to="/register/employee" className="mt-4">Register employee</Button>
          </Card>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <Card className="overflow-hidden p-0 md:grid md:grid-cols-2">
          <div className="p-8">
            <h2 className="text-2xl font-bold">For clients</h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
              Browse freely. Register only when you are ready to book single talent, multiple workers, or an entire team.
            </p>
            <Button as={Link} to="/register/client" className="mt-6">Create client account</Button>
          </div>
          <div className="p-8" style={{ background: 'var(--surface-2)' }}>
            <h2 className="text-2xl font-bold">For employees</h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
              Self-register to become a Team Leader, then register your team under you and grow your hierarchy.
            </p>
            <Button as={Link} to="/register/employee" variant="secondary" className="mt-6">Join as employee</Button>
          </div>
        </Card>
      </section>
    </div>
  )
}
