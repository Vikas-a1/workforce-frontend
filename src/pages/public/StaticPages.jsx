export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">About WorkForce</h1>
      <p className="mt-4 leading-relaxed" style={{ color: 'var(--muted)' }}>
        WorkForce Management System connects skilled employees and hiring clients.
        Employees can self-register as team leaders and grow hierarchical teams.
        Clients browse talent freely and register only when ready to book — hourly, daily, weekly, monthly, or yearly.
      </p>
    </div>
  )
}

export function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">Contact</h1>
      <p className="mt-4" style={{ color: 'var(--muted)' }}>
        Email support@workforce.local · Phone +91 99999 99999
      </p>
    </div>
  )
}
