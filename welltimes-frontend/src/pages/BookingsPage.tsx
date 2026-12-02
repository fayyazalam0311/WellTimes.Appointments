import { getAppointmentOverview } from '../api/aggregate'
import Badge from '../components/Badge'
import DateBadge from '../components/DateBadge'
import EmailLink from '../components/EmailLink'
import EmptyState from '../components/EmptyState'
import LoadError from '../components/LoadError'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import { useApiData } from '../hooks/useApiData'
import { formatTime, formatWeekdayDate, getPatientLabel, parseUtc } from '../utils/format'

function BookingsPage() {
  const { data, error, loading, reload } = useApiData(getAppointmentOverview)
  const bookings = data?.items

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle="Patients who booked your slots. Times are shown in your local time zone."
      />

      {error && <LoadError message={error} onRetry={reload} />}

      {data && data.warnings.length > 0 && (
        <div className="mb-4 space-y-3">
          {data.warnings.map((warning) => (
            <Notice key={warning} message={warning} />
          ))}
        </div>
      )}

      {loading && !data && <EmptyState message="Loading bookings..." />}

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
                  <EmailLink email={booking.patientEmail} />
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