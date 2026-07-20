import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { employeeApi } from '../../api/client'
import { Button, Card, Input, PageHeader, Select } from '../../components/ui'
import { getErrorMessage, SKILL_SUGGESTIONS } from '../../utils/helpers'
import { useState } from 'react'

export default function EmployeeProfilePage() {
  const qc = useQueryClient()
  const { data: me } = useQuery({ queryKey: ['emp-me'], queryFn: async () => (await employeeApi.me()).data })
  const [skill, setSkill] = useState({ name: '', level: 'beginner', experience_years: 0 })

  const update = useMutation({
    mutationFn: (payload) => employeeApi.updateMe(payload),
    onSuccess: () => { toast.success('Saved'); qc.invalidateQueries({ queryKey: ['emp-me'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const addSkill = useMutation({
    mutationFn: () => employeeApi.addSkill(me.id, skill),
    onSuccess: () => { toast.success('Skill added'); qc.invalidateQueries({ queryKey: ['emp-me'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  if (!me) return null

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle={me.employee_id} />
      <Card className="grid gap-3 sm:grid-cols-2">
        <Input label="City" defaultValue={me.city || ''} onBlur={(e) => update.mutate({ city: e.target.value })} />
        <Input label="State" defaultValue={me.state || ''} onBlur={(e) => update.mutate({ state: e.target.value })} />
        <Input label="Education" defaultValue={me.education || ''} onBlur={(e) => update.mutate({ education: e.target.value })} />
        <Select label="Availability" defaultValue={me.availability} onChange={(e) => update.mutate({ availability: e.target.value })}>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="booked">Booked</option>
          <option value="inactive">Inactive</option>
        </Select>
      </Card>
      <Card>
        <h3 className="font-semibold">Skills</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {(me.skills || []).map((s) => (
            <li key={s.name} className="flex justify-between border-b py-2" style={{ borderColor: 'var(--border)' }}>
              <span>{s.name} · {s.level}</span>
              <button className="text-red-600" onClick={() => employeeApi.removeSkill(me.id, s.name).then(() => qc.invalidateQueries({ queryKey: ['emp-me'] }))}>Remove</button>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <Select value={skill.name} onChange={(e) => setSkill({ ...skill, name: e.target.value })}>
            <option value="">Skill</option>
            {SKILL_SUGGESTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select value={skill.level} onChange={(e) => setSkill({ ...skill, level: e.target.value })}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </Select>
          <Button onClick={() => addSkill.mutate()} disabled={!skill.name}>Add skill</Button>
        </div>
      </Card>
    </div>
  )
}
