import { CalendarDays } from 'lucide-react'
import Badge from './Badge'

const times = ['9:00 AM', '9:30 AM', '10:30 AM', '11:00 AM', '11:30 AM', '2:00 PM']
const selectedTime = '10:30 AM'

function AuthPreview() {
  return (
    <aside
      aria-hidden="true"
      className="hidden items-center justify-center border-l border-line bg-brand-50 p-12 [background-image:radial-gradient(circle_at_1px_1px,var(--color-brand-200)_1px,transparent_0)] [background-size:24px_24px] lg:flex"
    >
      <div className="w-full max-w-md">
        <h2 className="max-w-sm text-3xl font-bold leading-tight tracking-tight text-brand-900">
          Book care without the phone calls.
        </h2>
        <p className="mt-3 max-w-sm text-brand-800/80">
          Pick an open time with your doctor, confirm it, and manage everything in one place.
        </p>

        <div className="mt-10">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-float">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <CalendarDays size={16} />
              Monday, 9 November
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {times.map((time) => (
                <span
                  key={time}
                  className={`rounded-lg py-2 text-center text-sm font-medium tabular-nums ${
                    time === selectedTime
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'border border-line text-slate-700'
                  }`}
                >
                  {time}
                </span>
              ))}
            </div>
          </div>

          <div className="relative -mt-3 ml-10 rounded-2xl border border-line bg-white p-4 shadow-float">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                AK
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">Dr. Ayesha Khan</p>
                <p className="truncate text-xs text-slate-500">Monday, 9 November at 10:30 AM</p>
              </div>
              <Badge tone="success">Booked</Badge>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default AuthPreview