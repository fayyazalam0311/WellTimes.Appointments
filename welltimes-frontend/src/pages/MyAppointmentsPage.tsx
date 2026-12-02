import { useState } from 'react'
import { getAppointmentOverview } from '../api/aggregate'
import { cancelAppointment } from '../api/appointments'
import Badge from '../components/Badge'
import Button from '../components/Button'
import DateBadge from '../components/DateBadge'
import EmailLink from '../components/EmailLink'
import EmptyState from '../components/EmptyState'
import LoadError from '../components/LoadError'
import Notice from '../components/Notice'
import PageHeader from '../components/PageHeader'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import type { AppointmentOverview } from '../types/api'
import { formatTime, formatWeekdayDate, isInFuture, parseUtc } from '../utils/format'

function MyAppointmentsPage() {
  const { data, error, loading, reload } = useApiData(getAppointmentOverview)
  const { showToast, showError } = useToast()
  const confirm = useConfirm()
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const appointments = data?.items

  async function handleCancel(appointment: AppointmentOverview) {
    const start = parseUtc(appointment.startTimeUtc)

    const confirmed = await confirm({
      title: 'Cancel this appointment?',
      message: `Your appointment with ${appointment.doctorName} on ${formatWeekdayDate(start)} at ${formatTime(start)} will be cancelled, and the time becomes available to other patients.`,
      confirmLabel: 'Cancel appointment',
      cancelLabel: 'Keep appointment',
      tone: 'danger',
    })
    if (!confirmed) return

    setCancellingId(appointment.id)

    try {
      await cancelAppointment(appointment.id)
      showToast({ kind: 'success', message: 'Your appointment was cancelled.' })
    } catch (err) {
      showError(err)
    } finally {
      setCancellingId(null)
      reload()
    }
  }

  return (
    <>
      <PageHeader
        title="My appointments"
        subtitle="Your upcoming and past bookings. Times are shown in your local time zone."
      />

      {error && <LoadError message={error} onRetry={reload} />}

      {data && data.warnings.length > 0 && (
        <div className="mb-4 space-y-3">
          {data.warnings.map((warning) => (
            <Notice key={warning} message={warning} />
          ))}
        </div>
      )}

      {loading && !data && <EmptyState message="Loading your appointments..." />}

      {appointments && appointments.length === 0 && (
        <EmptyState message="You have no appointments yet. Open the Open Slots page to book one." />
      )}

      {appointments && appointments.length > 0 && (
        <ul className="space-y-3">
          {appointments.map((appointment) => {
            const start = parseUtc(appointment.startTimeUtc)
            const end = parseUtc(appointment.endTimeUtc)
            const canCancel = appointment.status === 'Booked' && isInFuture(appointment.startTimeUtc)

            return (
              <li key={appointment.id} className="glass-card flex flex-wrap items-center gap-4">
                <DateBadge date={start} />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">{appointment.doctorName}</p>
                  <EmailLink email={appointment.doctorEmail} />
                  <p className="text-sm text-soft">
                    {formatWeekdayDate(start)}, {formatTime(start)} to {formatTime(end)}
                  </p>
                </div>

                <Badge tone={appointment.status === 'Booked' ? 'success' : 'danger'}>
                  {appointment.status}
                </Badge>

                {canCancel && (
                  <Button
                    variant="danger"
                    disabled={cancellingId === appointment.id}
                    onClick={() => handleCancel(appointment)}
                  >
                    {cancellingId === appointment.id ? 'Cancelling...' : 'Cancel'}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default MyAppointmentsPage