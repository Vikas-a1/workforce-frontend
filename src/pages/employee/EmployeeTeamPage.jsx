import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { employeeApi } from '../../api/client'
import { Badge, Button, Card, PageHeader, Table } from '../../components/ui'
import { statusColor } from '../../utils/helpers'
import RegisterEmployeePage from '../auth/RegisterEmployeePage'

export default function EmployeeTeamPage() {
  const { data: me } = useQuery({ queryKey: ['emp-me'], queryFn: async () => (await employeeApi.me()).data })
  const { data: team } = useQuery({
    queryKey: ['emp-team'],
    queryFn: async () => (await employeeApi.team()).data,
    enabled: !!me?.is_team_leader,
  })

  if (me && !me.is_team_leader) {
    return (
      <Card>
        <PageHeader title="Team" subtitle="Only team leaders can register and manage subordinates." />
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <PageHeader title="My team" subtitle="Hierarchy under you" actions={<Button as={Link} to="/employees" variant="secondary">Browse public</Button>} />
        <Table
          columns={[
            { key: 'employee_id', label: 'ID' },
            { key: 'name', label: 'Name', render: (r) => `${r.first_name} ${r.last_name}` },
            { key: 'mobile', label: 'Mobile' },
            { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
            { key: 'availability', label: 'Availability', render: (r) => <Badge color={statusColor(r.availability)}>{r.availability}</Badge> },
          ]}
          rows={team || []}
        />
      </div>
      <RegisterEmployeePage underLeader />
    </div>
  )
}
