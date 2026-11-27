import { Clock3, Stethoscope } from 'lucide-react'
import { getAvailableSlots } from '../../api/appointments'
import BarChart from '../../components/BarChart'
import LinkButton from '../../components/LinkButton'
import LoadError from '../../components/LoadError'
import StatCard from '../../components/StatCard'
import { useApiData } from '../../hooks/useApiData'
import { countPerDay, formatStat } from '../../utils/stats'

function AdminDashboard() {
  const slots = useApiData(getAvailableSlots)

  const doctorCount = slots.data ? new Set(slots.data.map((slot) => slot.doctorId)).size : null

  return (
    <>
      {slots.error && <LoadError message={slots.error} onRetry={slots.reload} />}

      <section
        aria-label="Overview"
        className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4"
      >
        <StatCard
          icon={Clock3}
          value={formatStat(slots.data?.length)}
          label="Open slots"
          hint="Across all doctors"
        />
        <StatCard
          icon={Stethoscope}
          value={formatStat(doctorCount)}
          label="Doctors with open slots"
          hint="Currently bookable"
        />
      </section>

      <div className="mt-4 grid gap-4 min-[820px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <BarChart
          title="Open slots, next 7 days"
          subtitle="Times patients can book right now"
          bars={countPerDay((slots.data ?? []).map((slot) => slot.startTimeUtc))}
        />

        <section className="glass-card min-w-0">
          <h2 className="font-bold text-ink">Doctor accounts</h2>
          <p className="mt-1 text-sm text-soft">
            Doctors cannot register themselves. Create their account here so they can publish times.
          </p>
          <LinkButton to="/doctors" className="mt-5">
            Add a doctor
          </LinkButton>
        </section>
      </div>
    </>
  )
}

export default AdminDashboard