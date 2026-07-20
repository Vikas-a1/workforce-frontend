import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { clientApi } from '../../api/client'
import { Button, Card, Input, TextArea } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function RegisterClientPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const bookEmployeeId = location.state?.bookEmployeeId
  const [form, setForm] = useState({
    company_name: '', owner_name: '', mobile: '', email: '', gst: '', address: '', password: '',
  })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await clientApi.register(form)
      toast.success('Client registered. Please login to book.')
      navigate('/login', { state: { from: bookEmployeeId ? `/client/book` : '/client', bookEmployeeId } })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card>
        <h1 className="text-2xl font-bold">Client registration</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Required to book employees. You can browse without an account.
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Input label="Company name" required value={form.company_name} onChange={(e) => set('company_name', e.target.value)} />
          <Input label="Owner name" required value={form.owner_name} onChange={(e) => set('owner_name', e.target.value)} />
          <Input label="Mobile" required value={form.mobile} onChange={(e) => set('mobile', e.target.value)} />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
          <Input label="GST" value={form.gst} onChange={(e) => set('gst', e.target.value)} />
          <TextArea label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} />
          <Input label="Password" type="password" required value={form.password} onChange={(e) => set('password', e.target.value)} />
          <Button className="w-full" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</Button>
        </form>
        <p className="mt-4 text-sm" style={{ color: 'var(--muted)' }}>
          Have an account? <Link to="/login" className="underline">Login</Link>
        </p>
      </Card>
    </div>
  )
}
