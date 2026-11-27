import { getDoctorAppointments } from '../api/appointments'
import Badge from '../components/Badge'
import DateBadge from '../components/DateBadge'
import EmptyState from '../components/EmptyState'
import LoadError from '../components/LoadError'
import PageHeader from '../components/PageHeader'
import { useApiData } from '../hooks/useApiData'
import { formatTime, formatWeekdayDate, getPatientLabel, parseUtc } from '../utils/format'

function BookingsPage() {
  const { data: bookings, error, loading, reload } = useApiData(getDoctorAppointments)

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle="Patients who booked your slots. Times are shown in your local time zone."
      />

      {error && <LoadError message={error} onRetry={reload} />}

      {loading && !bookings && <EmptyState message="Loading bookings..." />}

      {bookings && bookings.length === 0 && (
        <EmptyState message="No bookings yet. Patients can book as soon as you publish a slot." />
      )}

      {bookings && bookings.length > 0 && (
        <ul className="space-y-3">
          {bookings.map((booking) => {
            const start = parseUtc(booking.startTimeUtc)
            const end = parseUtc(booking.endTimeUtc)

            return (
              <li key={booking.id} className="glass-card flex flex-wrap items-center gap-4">
                <DateBadge date={start} />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">
                    {getPatientLabel(booking.patientName, booking.patientId)}
                  </p>
                  <p className="text-sm text-soft">
                    {formatWeekdayDate(start)}, {formatTime(start)} to {formatTime(end)}
                  </p>
                </div>

                <Badge tone={booking.status === 'Booked' ? 'success' : 'danger'}>
                  {booking.status}
                </Badge>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default BookingsPage