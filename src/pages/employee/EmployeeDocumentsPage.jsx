import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { documentApi, employeeApi } from '../../api/client'
import { Button, Card, Input, PageHeader, Select, Table } from '../../components/ui'
import { getErrorMessage } from '../../utils/helpers'

export default function EmployeeDocumentsPage() {
  const { data: me } = useQuery({ queryKey: ['emp-me'], queryFn: async () => (await employeeApi.me()).data })
  const qc = useQueryClient()
  const fileRef = useRef()
  const [docType, setDocType] = useState('resume')
  const [name, setName] = useState('')

  const { data: docs } = useQuery({
    queryKey: ['emp-docs', me?.id],
    enabled: !!me?.id,
    queryFn: async () => (await documentApi.list(me.id)).data,
  })

  const upload = useMutation({
    mutationFn: async () => {
      const file = fileRef.current?.files?.[0]
      if (!file) throw new Error('Choose a file')
      const fd = new FormData()
      fd.append('file', file)
      fd.append('doc_type', docType)
      if (name) fd.append('name', name)
      return documentApi.upload(fd)
    },
    onSuccess: () => {
      toast.success('Uploaded')
      qc.invalidateQueries({ queryKey: ['emp-docs'] })
      if (fileRef.current) fileRef.current.value = ''
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const remove = useMutation({
    mutationFn: (id) => documentApi.remove(id),
    onSuccess: () => { toast.success('Deleted'); qc.invalidateQueries({ queryKey: ['emp-docs'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="Documents" subtitle="Aadhar, PAN, resume, certificates, and more" />
      <Card className="mb-6 grid gap-3 sm:grid-cols-3">
        <Select label="Type" value={docType} onChange={(e) => setDocType(e.target.value)}>
          {['aadhar','pan','resume','certificate','experience_letter','police_verification','passport','driving_license','custom','profile_photo'].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
        <Input label="Display name" value={name} onChange={(e) => setName(e.target.value)} />
        <label className="block">
          <span className="label">File</span>
          <input ref={fileRef} type="file" className="input" />
        </label>
        <Button onClick={() => upload.mutate()} disabled={upload.isPending}>Upload</Button>
      </Card>
      <Table
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'doc_type', label: 'Type' },
          { key: 'file_size', label: 'Size', render: (r) => r.file_size ? `${Math.round(r.file_size / 1024)} KB` : '—' },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => <Button variant="ghost" className="!px-2 !py-1 text-xs text-red-600" onClick={() => remove.mutate(r.id)}>Delete</Button>,
          },
        ]}
        rows={docs || []}
      />
    </div>
  )
}
