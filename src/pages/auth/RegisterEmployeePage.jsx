import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { employeeApi } from '../../api/client'
import { Button, Card, Input, Select, TextArea } from '../../components/ui'
import { SKILL_SUGGESTIONS, getErrorMessage } from '../../utils/helpers'

const empty = {
  first_name: '', last_name: '', mobile: '', alternate_mobile: '', email: '', password: '',
  gender: '', date_of_birth: '', address: '', state: '', district: '', city: '', pincode: '',
  aadhar_number: '', pan_number: '', emergency_contact: '', blood_group: '', education: '',
  experience_years: 0, languages_known: '', driving_license: false, vehicle_available: false,
  skill_name: '', skill_level: 'beginner', skill_exp: 0,
  wage_hourly: 100, wage_daily: 800, wage_weekly: 5000, wage_monthly: 18000, wage_yearly: 200000,
}

export default function RegisterEmployeePage({ underLeader = false }) {
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        gender: form.gender || null,
        date_of_birth: form.date_of_birth || null,
        experience_years: Number(form.experience_years) || 0,
        languages_known: form.languages_known ? form.languages_known.split(',').map((s) => s.trim()).filter(Boolean) : [],
        skills: form.skill_name
          ? [{ name: form.skill_name, level: form.skill_level, experience_years: Number(form.skill_exp) || 0 }]
          : [],
        wages: {
          hourly: Number(form.wage_hourly) || 0,
          daily: Number(form.wage_daily) || 0,
          weekly: Number(form.wage_weekly) || 0,
          monthly: Number(form.wage_monthly) || 0,
          yearly: Number(form.wage_yearly) || 0,
        },
      }
      ;['skill_name','skill_level','skill_exp','wage_hourly','wage_daily','wage_weekly','wage_monthly','wage_yearly','languages_known'].forEach((k) => delete payload[k])

      if (underLeader) await employeeApi.registerUnder(payload)
      else await employeeApi.register(payload)

      toast.success(underLeader ? 'Team member registered' : 'Registered as Team Leader. Await admin approval.')
      navigate(underLeader ? '/employee/team' : '/login')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Card>
        <h1 className="text-2xl font-bold">{underLeader ? 'Register team member' : 'Employee registration'}</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          {underLeader ? 'This employee will be linked under your hierarchy.' : 'Self-register and become a Team Leader.'}
        </p>
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <Input label="First name" required value={form.first_name} onChange={(e) => set('first_name', e.target.value)} />
          <Input label="Last name" required value={form.last_name} onChange={(e) => set('last_name', e.target.value)} />
          <Input label="Mobile" required value={form.mobile} onChange={(e) => set('mobile', e.target.value)} />
          <Input label="Alternate mobile" value={form.alternate_mobile} onChange={(e) => set('alternate_mobile', e.target.value)} />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
          <Input label="Password" type="password" required value={form.password} onChange={(e) => set('password', e.target.value)} />
          <Select label="Gender" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </Select>
          <Input label="Date of birth" type="date" value={form.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)} />
          <div className="sm:col-span-2"><TextArea label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} /></div>
          <Input label="State" value={form.state} onChange={(e) => set('state', e.target.value)} />
          <Input label="District" value={form.district} onChange={(e) => set('district', e.target.value)} />
          <Input label="City" value={form.city} onChange={(e) => set('city', e.target.value)} />
          <Input label="Pincode" value={form.pincode} onChange={(e) => set('pincode', e.target.value)} />
          <Input label="Aadhar" value={form.aadhar_number} onChange={(e) => set('aadhar_number', e.target.value)} />
          <Input label="PAN" value={form.pan_number} onChange={(e) => set('pan_number', e.target.value)} />
          <Input label="Emergency contact" value={form.emergency_contact} onChange={(e) => set('emergency_contact', e.target.value)} />
          <Input label="Blood group" value={form.blood_group} onChange={(e) => set('blood_group', e.target.value)} />
          <Input label="Education" value={form.education} onChange={(e) => set('education', e.target.value)} />
          <Input label="Experience (years)" type="number" value={form.experience_years} onChange={(e) => set('experience_years', e.target.value)} />
          <Input label="Languages (comma separated)" value={form.languages_known} onChange={(e) => set('languages_known', e.target.value)} />
          <Select label="Primary skill" value={form.skill_name} onChange={(e) => set('skill_name', e.target.value)}>
            <option value="">Select</option>
            {SKILL_SUGGESTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select label="Skill level" value={form.skill_level} onChange={(e) => set('skill_level', e.target.value)}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </Select>
          <Input label="Hourly wage" type="number" value={form.wage_hourly} onChange={(e) => set('wage_hourly', e.target.value)} />
          <Input label="Daily wage" type="number" value={form.wage_daily} onChange={(e) => set('wage_daily', e.target.value)} />
          <Input label="Weekly wage" type="number" value={form.wage_weekly} onChange={(e) => set('wage_weekly', e.target.value)} />
          <Input label="Monthly wage" type="number" value={form.wage_monthly} onChange={(e) => set('wage_monthly', e.target.value)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.driving_license} onChange={(e) => set('driving_license', e.target.checked)} /> Driving license</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.vehicle_available} onChange={(e) => set('vehicle_available', e.target.checked)} /> Vehicle available</label>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>{loading ? 'Submitting…' : 'Register'}</Button>
            {!underLeader && <p className="mt-3 text-sm" style={{ color: 'var(--muted)' }}>Already have an account? <Link to="/login" className="underline">Login</Link></p>}
          </div>
        </form>
      </Card>
    </div>
  )
}
