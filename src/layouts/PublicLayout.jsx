import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FiBriefcase, FiMoon, FiSun, FiMenu, FiX } from 'react-icons/fi'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { Button } from '../components/ui'

export function PublicLayout() {
  const { user, logout, isAuthenticated } = useAuth()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const dashPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'employee' ? '/employee' : user?.role === 'client' ? '/client' : '/login'

  return (
    <div className="min-h-screen">
      <header
        className="sticky top-0 z-40 border-b backdrop-blur"
        style={{ borderColor: 'var(--border)', background: 'color-mix(in srgb, var(--surface) 85%, transparent)' }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: 'var(--accent)' }}>
              <FiBriefcase />
            </span>
            WorkForce
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <NavLink to="/employees" className={({ isActive }) => (isActive ? 'text-[var(--accent)]' : '')}>Find Talent</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <button className="btn btn-ghost" onClick={toggle} aria-label="Toggle theme">
              {theme === 'dark' ? <FiSun /> : <FiMoon />}
            </button>
            {isAuthenticated ? (
              <>
                <Button as={Link} to={dashPath} variant="secondary">Dashboard</Button>
                <Button variant="ghost" onClick={() => { logout(); navigate('/') }}>Logout</Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" variant="secondary">Login</Button>
                <Button as={Link} to="/register/employee">Join as Employee</Button>
              </>
            )}
          </div>
          <button className="btn btn-ghost md:hidden" onClick={() => setOpen(!open)}>
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
        {open && (
          <div className="space-y-2 border-t px-4 py-3 md:hidden" style={{ borderColor: 'var(--border)' }}>
            <Link to="/employees" className="block py-2" onClick={() => setOpen(false)}>Find Talent</Link>
            <Link to="/about" className="block py-2" onClick={() => setOpen(false)}>About</Link>
            <Link to="/login" className="block py-2" onClick={() => setOpen(false)}>Login</Link>
            <Link to="/register/client" className="block py-2" onClick={() => setOpen(false)}>Register as Client</Link>
          </div>
        )}
      </header>
      <Outlet />
      <footer className="mt-16 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 md:flex-row md:justify-between">
          <div>
            <p className="font-bold">WorkForce Management System</p>
            <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>Hire skilled teams by the hour, day, or year.</p>
          </div>
          <div className="flex gap-6 text-sm" style={{ color: 'var(--muted)' }}>
            <Link to="/employees">Employees</Link>
            <Link to="/register/client">Hire</Link>
            <Link to="/register/employee">Join</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
