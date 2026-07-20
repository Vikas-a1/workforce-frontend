export const SKILL_SUGGESTIONS = [
  'Electrician', 'Plumber', 'Welder', 'Carpenter', 'Painter', 'Cleaner',
  'Housekeeping', 'Security Guard', 'Cook', 'Driver', 'Mechanic', 'Gardener',
  'Mason', 'Helper', 'Labour', 'Machine Operator', 'AC Technician',
  'Computer Operator', 'Data Entry', 'Supervisor', 'Civil Engineer',
  'Site Engineer', 'Construction Worker', 'Solar Installer', 'Fabricator',
  'Warehouse Worker', 'Delivery Executive', 'Office Boy', 'Receptionist',
  'Nurse', 'Teacher', 'Sales Executive', 'Marketing Executive', 'Accountant',
  'HR', 'IT Support', 'Software Developer', 'Backend Developer',
  'Frontend Developer', 'Full Stack Developer', 'Flutter Developer',
  'React Developer', 'Python Developer', 'Machine Learning Engineer',
  'AI Engineer', 'Graphic Designer', 'Video Editor', 'Digital Marketing',
  'SEO', 'Content Writer',
]

export function formatCurrency(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n || 0)
}

export function statusColor(status) {
  const map = {
    active: 'var(--success)',
    available: 'var(--success)',
    completed: 'var(--success)',
    pending: 'var(--warning)',
    accepted: '#0284c7',
    assigned: '#0284c7',
    started: '#7c3aed',
    cancelled: 'var(--danger)',
    rejected: 'var(--danger)',
    blocked: 'var(--danger)',
    inactive: 'var(--muted)',
    busy: 'var(--warning)',
    booked: '#0284c7',
    on_leave: 'var(--warning)',
  }
  return map[status] || 'var(--muted)'
}

export function getErrorMessage(err) {
  return err?.response?.data?.detail || err?.message || 'Something went wrong'
}
