import { getMonthAbbr } from '../utils/format'

type DateBadgeProps = {
  date: Date
}

function DateBadge({ date }: DateBadgeProps) {
  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white shadow-sm"
    >
      <span className="text-[11px] font-bold leading-none text-sea">{getMonthAbbr(date)}</span>
      <span className="mt-1 text-xl font-extrabold leading-none text-ink">{date.getDate()}</span>
    </div>
  )
}

export default DateBadge