import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { bookingApi } from '../../api/client'
import { Button, Card, Input, PageHeader, Select, TextArea } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function BookEmployeesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const employeeIds = location.state?.employeeIds || []
  const initialMode = location.state?.mode || (employeeIds.length > 1 ? 'multiple' : 'single')
  const [form, setForm] = useState({
    mode: initialMode,
    booking_type: 'daily',
    start_date: '',
    end_date: '',
    start_time: '09:00',
    end_time: '18:00',
    working_hours: 8,
    work_location: '',
    gps_location: '',
    description: '',
    required_skills: '',
  })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!employeeIds.length) {
      toast.error('No employees selected')
      return
    }
    setLoading(true)
    try {
      const { data } = await bookingApi.create({
        employee_ids: employeeIds,
        mode: form.mode,
        booking_type: form.booking_type,
        start_date: form.start_date,
        end_date: form.end_date,
        start_time: form.start_time,
        end_time: form.end_time,
        working_hours: Number(form.working_hours) || null,
        work_location: form.work_location,
        gps_location: form.gps_location,
        description: form.description,
        required_skills: form.required_skills ? form.required_skills.split(',').map((s) => s.trim()) : [],
      })
      toast.success(`Booking ${data.booking_code} created`)
      navigate('/client/bookings')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Create booking" subtitle={`${employeeIds.length} employee(s) selected`} />
      <Card>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <Select label="Mode" value={form.mode} onChange={(e) => set('mode', e.target.value)}>
            <option value="single">Single</option>
            <option value="multiple">Multiple</option>
            <option value="team">Entire team</option>
          </Select>
          <Select label="Booking type" value={form.booking_type} onChange={(e) => set('booking_type', e.target.value)}>
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </Select>
          <Input label="Start date" type="date" required value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
          <Input label="End date" type="date" required value={form.end_date} onChange={(e) => set('end_date', e.target.value)} />
          <Input label="Start time" type="time" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} />
          <Input label="End time" type="time" value={form.end_time} onChange={(e) => set('end_time', e.target.value)} />
          <Input label="Working hours" type="number" value={form.working_hours} onChange={(e) => set('working_hours', e.target.value)} />
          <Input label="Work location" value={form.work_location} onChange={(e) => set('work_location', e.target.value)} />
          <Input label="GPS location" value={form.gps_location} onChange={(e) => set('gps_location', e.target.value)} />
          <Input label="Required skills" value={form.required_skills} onChange={(e) => set('required_skills', e.target.value)} />
          <div className="sm:col-span-2"><TextArea label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} /></div>
          <div className="sm:col-span-2"><Button disabled={loading || !employeeIds.length}>{loading ? 'Booking…' : 'Confirm booking'}</Button></div>
        </form>
      </Card>
    </div>
  )
}
