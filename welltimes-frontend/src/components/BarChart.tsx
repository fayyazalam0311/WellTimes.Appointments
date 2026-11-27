import type { DayBar } from '../utils/stats'

type BarChartProps = {
  title: string
  subtitle: string
  bars: DayBar[]
}

const MAX_BAR_PX = 110

function BarChart({ title, subtitle, bars }: BarChartProps) {
  const max = Math.max(...bars.map((bar) => bar.count))
  const tallestIndex = bars.findIndex((bar) => bar.count === max)
  const summary = bars.map((bar) => `${bar.label}: ${bar.count}`).join(', ')

  return (
    <section className="glass-card min-w-0">
      <h2 className="font-bold text-ink">{title}</h2>
      <p className="text-sm text-soft">{subtitle}</p>

      {max === 0 ? (
        <p className="py-12 text-center text-sm text-soft">Nothing scheduled in the next 7 days.</p>
      ) : (
        <div role="img" aria-label={`${title}. ${summary}`}>
          <div className="mt-5 flex h-36 items-end gap-3" aria-hidden="true">
            {bars.map((bar, index) => {
              const height = bar.count === 0 ? 3 : Math.max(Math.round((bar.count / max) * MAX_BAR_PX), 8)

              return (
                <div key={bar.key} className="flex h-full flex-1 flex-col justify-end text-center">
                  <span className="mb-1 text-xs font-bold text-ink">{bar.count}</span>
                  <div
                    style={{ height }}
                    className={`rounded-t-xl ${
                      index === tallestIndex
                        ? 'bg-linear-to-t from-sea to-aqua'
                        : 'bg-linear-to-t from-aqua/40 to-aqua-bright/60'
                    }`}
                  />
                </div>
              )
            })}
          </div>

          <div className="mt-2 flex gap-3" aria-hidden="true">
            {bars.map((bar) => (
              <span key={bar.key} className="flex-1 text-center text-xs font-semibold text-soft">
                {bar.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default BarChart