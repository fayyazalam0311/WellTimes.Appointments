import { useMemo, useState } from 'react'
import { getAppointmentOverview } from '../api/aggregate'
import { deleteSlot, getMySlots } from '../api/appointments'
import Badge from '../components/Badge'
import Button from '../components/Button'
import DateBadge from '../components/DateBadge'
import EmailLink from '../components/EmailLink'
import EmptyState from '../components/EmptyState'
import LinkButton from '../components/LinkButton'
import LoadError from '../components/LoadError'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import SlotEditor from '../components/SlotEditor'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import type { AppointmentOverview, Slot } from '../types/api'
import { formatTime, formatWeekdayDate, getPatientLabel, parseUtc } from '../utils/format'

function MySlotsPage() {
  const { data: slots, error, loading, reload } = useApiData(getMySlots)
  const bookings = useApiData(getAppointmentOverview)
  const { showToast, showError } = useToast()
  const confirm = useConfirm()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const bookedBySlot = useMemo(() => {
    const map = new Map<string, AppointmentOverview>()

    for (const item of bookings.data?.items ?? []) {
      if (item.status === 'Booked') {
        map.set(item.slotId, item)
      }
    }

    return map
  }, [bookings.data])

  const notices: string[] = []
  if (bookings.error) {
    notices.push(`Patient details could not be loaded. ${bookings.error}`)
  }
  for (const warning of bookings.data?.warnings ?? []) {
    notices.push(warning)
  }

  async function handleDelete(slot: Slot) {
    const start = parseUtc(slot.startTimeUtc)

    const confirmed = await confirm({
      title: 'Delete this slot?',
      message: `The slot on ${formatWeekdayDate(start)} at ${formatTime(start)} will be removed. This cannot be undone.`,
      confirmLabel: 'Delete slot',
      tone: 'danger',
    })
    if (!confirmed) return

    setDeletingId(slot.id)

    try {
      await deleteSlot(slot.id)
      showToast({ kind: 'success', message: 'Slot deleted.' })
    } catch (err) {
      showError(err)
    } finally {
      setDeletingId(null)
      reload()
    }
  }

  return (
    <>
      <PageHeader
        title="My slots"
        subtitle="You can change the time of any upcoming slot. Only open slots can be deleted."
        actions={<LinkButton to="/slots/new">Create slot</LinkButton>}
      />

      {error && <LoadError message={error} onRetry={reload} />}

      {notices.length > 0 && (
        <div className="mb-4 space-y-3">
          {notices.map((notice) => (
            <Notice key={notice} message={notice} />
          ))}
        </div>
      )}

      {loading && !slots && <EmptyState message="Loading your slots..." />}

      {slots && slots.length === 0 && (
        <EmptyState message="You have no upcoming slots. Create one so patients can book you." />
      )}

      {slots && slots.length > 0 && (
        <ul className="space-y-3">
          {slots.map((slot) => {
            const start = parseUtc(slot.startTimeUtc)
            const end = parseUtc(slot.endTimeUtc)
            const label = `${formatWeekdayDate(start)} at ${formatTime(start)}`
            const booking = bookedBySlot.get(slot.id)
            const bookedBy = booking
              ? { name: getPatientLabel(booking.patientName, booking.patientId), email: booking.patientEmail }
              : null

            if (editingId === slot.id) {
              return (
                <li key={slot.id}>
                  <SlotEditor
                    slot={slot}
                    bookedBy={bookedBy}
                    onCancel={() => setEditingId(null)}
                    onSaved={() => {
                      setEditingId(null)
                      reload()
                      bookings.reload()
                    }}
                  />
                </li>
              )
            }

            return (
              <li key={slot.id} className="glass-card flex flex-wrap items-center gap-4">
                <DateBadge date={start} />

                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{formatWeekdayDate(start)}</p>
                  <p className="text-sm text-soft">
                    {formatTime(start)} to {formatTime(end)}
                  </p>
                  {slot.isBooked && bookedBy && (
                    <>
                      <p className="mt-1 text-sm font-semibold text-ink">Booked by {bookedBy.name}</p>
                      <EmailLink email={bookedBy.email} />
                    </>
                  )}
                </div>

                <Badge tone={slot.isBooked ? 'neutral' : 'success'}>
                  {slot.isBooked ? 'Booked' : 'Open'}
                </Badge>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    aria-label={`Edit slot on ${label}`}
                    onClick={() => setEditingId(slot.id)}
                  >
                    Edit
                  </Button>

                  {!slot.isBooked && (
                    <Button
                      variant="danger"
                      aria-label={`Delete slot on ${label}`}
                      disabled={deletingId === slot.id}
                      onClick={() => handleDelete(slot)}
                    >
                      {deletingId === slot.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default MySlotsPage