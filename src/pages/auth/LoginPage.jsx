import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { Button, Card, Input } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const u = await login(identifier, password)
      toast.success(`Welcome, ${u.name}`)
      const from = location.state?.from
      if (from) navigate(from)
      else if (u.role === 'admin') navigate('/admin')
      else if (u.role === 'employee') navigate('/employee')
      else navigate('/client')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <Card className="w-full">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>Mobile or email + password</p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Input label="Mobile or email" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button className="w-full" disabled={loading}>{loading ? 'Signing in…' : 'Login'}</Button>
        </form>
        <div className="mt-4 space-y-1 text-sm" style={{ color: 'var(--muted)' }}>
          <p>Admin demo: 9999999999 / 1234</p>
          <p><Link to="/register/employee" className="underline">Register employee</Link> · <Link to="/register/client" className="underline">Register client</Link></p>
        </div>
      </Card>
    </div>
  )
}
