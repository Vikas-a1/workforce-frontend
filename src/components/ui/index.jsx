import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import clsx from 'clsx'

export function Button({ as: Comp = 'button', variant = 'primary', className, children, ...props }) {
  return (
    <Comp className={clsx('btn', variant === 'primary' && 'btn-primary', variant === 'secondary' && 'btn-secondary', variant === 'ghost' && 'btn-ghost', className)} {...props}>
      {children}
    </Comp>
  )
}

export function Card({ className, children, ...props }) {
  return (
    <div className={clsx('card p-5', className)} {...props}>
      {children}
    </div>
  )
}

export function Input({ label, error, className, ...props }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <input className={clsx('input', className)} {...props} />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

export function Select({ label, children, ...props }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <select className="input" {...props}>
        {children}
      </select>
    </label>
  )
}

export function TextArea({ label, ...props }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <textarea className="input min-h-[100px]" {...props} />
    </label>
  )
}

export function Badge({ children, color }) {
  return (
    <span className="badge" style={color ? { color, background: `color-mix(in srgb, ${color} 15%, transparent)` } : undefined}>
      {children}
    </span>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>{subtitle}</p>}
      </div>
      {actions}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>{label}</p>
          <p className="mt-2 text-2xl font-bold mono">{value}</p>
        </div>
        {Icon && (
          <div className="rounded-xl p-2.5" style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)', color: 'var(--accent)' }}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </Card>
  )
}

export function Skeleton({ className }) {
  return <div className={clsx('skeleton', className)} />
}

export function EmptyState({ title, description, action }) {
  return (
    <Card className="py-12 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  )
}

export function EmployeeCard({ employee, onBook }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
      <Card className="h-full transition hover:-translate-y-0.5">
        <div className="flex items-start gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: 'var(--accent)' }}
          >
            {(employee.first_name?.[0] || 'E') + (employee.last_name?.[0] || '')}
          </div>
          <div className="min-w-0 flex-1">
            <Link to={`/employees/${employee.id}`} className="font-semibold hover:underline">
              {employee.first_name} {employee.last_name}
            </Link>
            <p className="text-xs mono" style={{ color: 'var(--muted)' }}>{employee.employee_id}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {(employee.skills || []).slice(0, 3).map((s) => (
                <Badge key={s.name}>{s.name}</Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span style={{ color: 'var(--muted)' }}>
            {employee.city || 'India'} · ★ {employee.rating_avg?.toFixed?.(1) || '0.0'}
          </span>
          <span className="font-semibold mono">{formatWage(employee)}</span>
        </div>
        <div className="mt-4 flex gap-2">
          <Button as={Link} to={`/employees/${employee.id}`} variant="secondary" className="flex-1 text-sm">
            View
          </Button>
          <Button className="flex-1 text-sm" onClick={() => onBook?.(employee)}>
            Book
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}

function formatWage(e) {
  const d = e?.wages?.daily
  if (!d) return 'Quote'
  return `₹${d}/day`
}

export function Table({ columns, rows, empty }) {
  if (!rows?.length) return empty || <EmptyState title="No data" />
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id || i} style={{ borderBottom: '1px solid var(--border)' }}>
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3 align-middle">
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
