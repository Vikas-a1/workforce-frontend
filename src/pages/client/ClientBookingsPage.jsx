import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { bookingApi, reviewApi } from '../../api/client'
import { Badge, Button, Card, Input, PageHeader, Table, TextArea } from '../../components/ui'
import { formatCurrency, getErrorMessage, statusColor } from '../../utils/helpers'

export default function ClientBookingsPage() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['client-bookings-full'],
    queryFn: async () => (await bookingApi.mine({ page_size: 50 })).data,
  })
  const [review, setReview] = useState({ booking_id: '', employee_id: '', stars: 5, review: '' })

  const mutate = useMutation({
    mutationFn: async ({ id, action, payload }) => {
      if (action === 'cancel') return bookingApi.cancel(id)
      if (action === 'extend') return bookingApi.extend(id, payload)
    },
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['client-bookings-full'] }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const submitReview = useMutation({
    mutationFn: () => reviewApi.create(review),
    onSuccess: () => { toast.success('Review submitted'); setReview({ booking_id: '', employee_id: '', stars: 5, review: '' }) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div>
      <PageHeader title="My bookings" subtitle="Track, cancel, extend, and rate" />
      <Table
        columns={[
          { key: 'booking_code', label: 'Code' },
          { key: 'mode', label: 'Mode' },
          { key: 'booking_type', label: 'Type' },
          { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor(r.status)}>{r.status}</Badge> },
          { key: 'dates', label: 'Dates', render: (r) => `${r.start_date} → ${r.end_date}` },
          { key: 'total_amount', label: 'Amount', render: (r) => formatCurrency(r.total_amount) },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                {!['completed','cancelled','rejected'].includes(r.status) && (
                  <>
                    <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => mutate.mutate({ id: r.id, action: 'cancel' })}>Cancel</Button>
                    <Button
                      variant="secondary"
                      className="!px-2 !py-1 text-xs"
                      onClick={() => {
                        const end = prompt('New end date (YYYY-MM-DD)', r.end_date)
                        if (end) mutate.mutate({ id: r.id, action: 'extend', payload: { end_date: end } })
                      }}
                    >
                      Extend
                    </Button>
                  </>
                )}
                {r.status === 'completed' && (
                  <Button
                    className="!px-2 !py-1 text-xs"
                    onClick={() => setReview({ booking_id: r.id, employee_id: r.employee_ids?.[0] || '', stars: 5, review: '' })}
                  >
                    Rate
                  </Button>
                )}
              </div>
            ),
          },
        ]}
        rows={data?.items || []}
      />

      {review.booking_id && (
        <Card className="mt-6 space-y-3">
          <h3 className="font-semibold">Leave a review</h3>
          <Input label="Employee ID (mongo id)" value={review.employee_id} onChange={(e) => setReview({ ...review, employee_id: e.target.value })} />
          <Input label="Stars (1-5)" type="number" min={1} max={5} value={review.stars} onChange={(e) => setReview({ ...review, stars: Number(e.target.value) })} />
          <TextArea label="Review" value={review.review} onChange={(e) => setReview({ ...review, review: e.target.value })} />
          <Button onClick={() => submitReview.mutate()}>Submit review</Button>
        </Card>
      )}
    </div>
  )
}
