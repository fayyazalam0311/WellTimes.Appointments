import type { Appointment } from '../types/api'
import { formatTime, formatWeekdayDate, getPatientLabel, parseUtc } from '../utils/format'
import DateBadge from './DateBadge'

type NextAppointmentCardProps = {
  appointment: Appointment | null
  viewer: 'Patient' | 'Doctor'
}

function NextAppointmentCard({ appointment, viewer }: NextAppointmentCardProps) {
  const start = appointment ? parseUtc(appointment.startTimeUtc) : null
  const end = appointment ? parseUtc(appointment.endTimeUtc) : null

  const who = appointment
    ? viewer === 'Patient'
      ? appointment.doctorName
      : getPatientLabel(appointment.patientName, appointment.patientId)
    : ''

  return (
    <section className="glass-card min-w-0">
      <h2 className="font-bold text-ink">Next appointment</h2>

      {appointment && start && end ? (
        <div className="mt-4 flex items-center gap-4">
          <DateBadge date={start} />
          <div className="min-w-0">
            <p className="truncate font-bold text-ink">{who}</p>
            <p className="text-sm text-soft">{formatWeekdayDate(start)}</p>
            <p className="text-sm text-soft">
              {formatTime(start)} to {formatTime(end)}
            </p>
          </div>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-soft">No upcoming appointments.</p>
      )}
    </section>
  )
}

export default NextAppointmentCard