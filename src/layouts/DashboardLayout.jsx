import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  FiBriefcase, FiHome, FiUsers, FiCalendar, FiFileText, FiBell,
  FiSettings, FiLogOut, FiMoon, FiSun, FiUserPlus, FiBarChart2,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'

const menus = {
  admin: [
    { to: '/admin', label: 'Overview', icon: FiBarChart2, end: true },
    { to: '/admin/employees', label: 'Employees', icon: FiUsers },
    { to: '/admin/clients', label: 'Clients', icon: FiBriefcase },
    { to: '/admin/bookings', label: 'Bookings', icon: FiCalendar },
    { to: '/admin/notifications', label: 'Notifications', icon: FiBell },
    { to: '/admin/settings', label: 'Settings', icon: FiSettings },
  ],
  employee: [
    { to: '/employee', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/employee/jobs', label: 'Jobs', icon: FiCalendar },
    { to: '/employee/team', label: 'Team', icon: FiUserPlus },
    { to: '/employee/documents', label: 'Documents', icon: FiFileText },
    { to: '/employee/notifications', label: 'Notifications', icon: FiBell },
    { to: '/employee/profile', label: 'Profile', icon: FiSettings },
  ],
  client: [
    { to: '/client', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/client/browse', label: 'Browse', icon: FiUsers },
    { to: '/client/bookings', label: 'Bookings', icon: FiCalendar },
    { to: '/client/invoices', label: 'Invoices', icon: FiFileText },
    { to: '/client/notifications', label: 'Notifications', icon: FiBell },
    { to: '/client/profile', label: 'Profile', icon: FiSettings },
  ],
}

export function DashboardLayout({ role }) {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const items = menus[role] || []

  return (
    <div className="flex min-h-screen">
      <aside
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r p-4 md:flex"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <Link to="/" className="mb-8 flex items-center gap-2 px-2 font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: 'var(--accent)' }}>
            <FiBriefcase />
          </span>
          WorkForce
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-[var(--accent)]' : 'hover:bg-[var(--surface-2)]'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          className="btn btn-ghost justify-start"
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          <FiLogOut /> Logout
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="flex items-center justify-between border-b px-4 py-3 md:px-8"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>{role} console</p>
            <p className="font-semibold">{user?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn btn-ghost" onClick={toggle}>{theme === 'dark' ? <FiSun /> : <FiMoon />}</button>
            <Link to="/" className="btn btn-secondary text-sm">Public site</Link>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
