import type { Appointment } from '../types/api'
import { parseUtc } from './format'

export type DayBar = {
  key: string
  label: string
  count: number
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function countPerDay(startTimes: string[], days = 7, from: Date = new Date()): DayBar[] {
  const bars: DayBar[] = Array.from({ length: days }, (_, index) => {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + index)
    return {
      key: dayKey(day),
      label: day.toLocaleDateString(undefined, { weekday: 'short' }),
      count: 0,
    }
  })

  for (const value of startTimes) {
    const bar = bars.find((item) => item.key === dayKey(parseUtc(value)))
    if (bar) bar.count += 1
  }

  return bars
}

export function getUpcoming(appointments: Appointment[]): Appointment[] {
  const now = Date.now()

  return appointments
    .filter((item) => item.status === 'Booked' && parseUtc(item.startTimeUtc).getTime() > now)
    .sort((a, b) => parseUtc(a.startTimeUtc).getTime() - parseUtc(b.startTimeUtc).getTime())
}

export function countCancelled(appointments: Appointment[]): number {
  return appointments.filter((item) => item.status === 'Cancelled').length
}

export function formatStat(value: number | null | undefined): string {
  return value === null || value === undefined ? '-' : String(value)
}