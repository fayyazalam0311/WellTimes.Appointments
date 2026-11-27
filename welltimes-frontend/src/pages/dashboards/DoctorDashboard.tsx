import { CalendarCheck, CalendarX, Clock3 } from 'lucide-react'
import { getAvailableSlots, getDoctorAppointments } from '../../api/appointments'
import BarChart from '../../components/BarChart'
import LoadError from '../../components/LoadError'
import NextAppointmentCard from '../../components/NextAppointmentCard'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../context/useAuth'
import { useApiData } from '../../hooks/useApiData'
import { countCancelled, countPerDay, formatStat, getUpcoming } from '../../utils/stats'

function DoctorDashboard() {
  const { user } = useAuth()
  const bookings = useApiData(getDoctorAppointments)
  const slots = useApiData(getAvailableSlots)

  const upcoming = bookings.data ? getUpcoming(bookings.data) : null
  const cancelled = bookings.data ? countCancelled(bookings.data) : null
  const mySlots = slots.data && user ? slots.data.filter((slot) => slot.doctorId === user.id) : null
  const error = bookings.error ?? slots.error

  function reloadAll() {
    bookings.reload()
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
          label="Upcoming bookings"
          hint="Patients who booked you"
        />
        <StatCard
          icon={Clock3}
          value={formatStat(mySlots?.length)}
          label="Open slots"
          hint="Published and not booked"
        />
        <StatCard
          icon={CalendarX}
          value={formatStat(cancelled)}
          label="Cancelled"
          hint="Bookings patients cancelled"
        />
      </section>

      <div className="mt-4 grid gap-4 min-[820px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <BarChart
          title="Bookings, next 7 days"
          subtitle="Appointments booked on your slots"
          bars={countPerDay((upcoming ?? []).map((item) => item.startTimeUtc))}
        />
        <NextAppointmentCard appointment={upcoming?.[0] ?? null} viewer="Doctor" />
      </div>
    </>
  )
}

export default DoctorDashboard