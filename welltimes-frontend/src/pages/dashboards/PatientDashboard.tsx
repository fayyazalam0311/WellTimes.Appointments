import { CalendarCheck, CalendarX, Clock3 } from 'lucide-react'
import { getAvailableSlots, getMyAppointments } from '../../api/appointments'
import BarChart from '../../components/BarChart'
import LoadError from '../../components/LoadError'
import NextAppointmentCard from '../../components/NextAppointmentCard'
import StatCard from '../../components/StatCard'
import { useApiData } from '../../hooks/useApiData'
import { countCancelled, countPerDay, formatStat, getUpcoming } from '../../utils/stats'

function PatientDashboard() {
  const appointments = useApiData(getMyAppointments)
  const slots = useApiData(getAvailableSlots)

  const upcoming = appointments.data ? getUpcoming(appointments.data) : null
  const cancelled = appointments.data ? countCancelled(appointments.data) : null
  const error = appointments.error ?? slots.error

  function reloadAll() {
    appointments.reload()
    slots.reload()
  }

  return (
    <>
      {error && <LoadError message={error} onRetry={reloadAll} />}

      <section
        aria-label="Overview"
        className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4"
      >
        <StatCard
          icon={CalendarCheck}
          value={formatStat(upcoming?.length)}
          label="Upcoming"
          hint="Booked and still ahead"
        />
        <StatCard
          icon={CalendarX}
          value={formatStat(cancelled)}
          label="Cancelled"
          hint="Kept in your history"
        />
        <StatCard
          icon={Clock3}
          value={formatStat(slots.data?.length)}
          label="Open slots"
          hint="Available to book now"
        />
      </section>

      <div className="mt-4 grid gap-4 min-[820px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <BarChart
          title="Your next 7 days"
          subtitle="Appointments you have booked"
          bars={countPerDay((upcoming ?? []).map((item) => item.startTimeUtc))}
        />
        <NextAppointmentCard appointment={upcoming?.[0] ?? null} viewer="Patient" />
      </div>
    </>
  )
}

export default PatientDashboard