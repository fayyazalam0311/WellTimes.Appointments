import { useState } from 'react'
import { bookAppointment, getAvailableSlots } from '../api/appointments'
import Alert from '../components/Alert'
import Badge from '../components/Badge'
import Button from '../components/Button'
import DateBadge from '../components/DateBadge'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import { formatTime, formatWeekdayDate, parseUtc } from '../utils/format'

function OpenSlotsPage() {
  const { data: slots, error, loading, reload } = useApiData(getAvailableSlots)
  const { showToast, showError } = useToast()
  const [bookingId, setBookingId] = useState<string | null>(null)

  async function handleBook(slotId: string, doctorName: string) {
    setBookingId(slotId)

    try {
      await bookAppointment({ slotId })
      showToast({ kind: 'success', message: `Appointment booked with ${doctorName}.` })
    } catch (err) {
      showError(err)
    } finally {
      setBookingId(null)
      reload()
    }
  }

  return (
    <>
      <PageHeader
        title="Open slots"
        subtitle="Pick a time that suits you. Times are shown in your local time zone."
      />

      {error && (
        <div className="mb-4 space-y-3">
          <Alert message={error} />
          <Button variant="ghost" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {loading && !slots && <EmptyState message="Loading open slots..." />}

      {slots && slots.length === 0 && (
        <EmptyState message="No open slots right now. Check back soon." />
      )}

      {slots && slots.length > 0 && (
        <ul className="space-y-3">
          {slots.map((slot) => {
            const start = parseUtc(slot.startTimeUtc)
            const end = parseUtc(slot.endTimeUtc)

            return (
              <li key={slot.id} className="glass-card flex flex-wrap items-center gap-4">
                <DateBadge date={start} />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">{slot.doctorName}</p>
                  <p className="text-sm text-soft">
                    {formatWeekdayDate(start)}, {formatTime(start)} to {formatTime(end)}
                  </p>
                </div>

                <Badge tone="success">Open</Badge>

                <Button
                  disabled={bookingId === slot.id}
                  onClick={() => handleBook(slot.id, slot.doctorName)}
                >
                  {bookingId === slot.id ? 'Booking...' : 'Book'}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default OpenSlotsPage