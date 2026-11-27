export type SlotRangeResult =
  | { ok: true; start: Date; end: Date; startTime: string; endTime: string }
  | { ok: false; message: string }

export function buildSlotRange(date: string, startTime: string, endTime: string): SlotRangeResult {
  if (!date || !startTime || !endTime) {
    return { ok: false, message: 'Choose a date, a start time and an end time.' }
  }

  const start = new Date(`${date}T${startTime}`)
  const end = new Date(`${date}T${endTime}`)

  if (end.getTime() <= start.getTime()) {
    return { ok: false, message: 'The end time must be after the start time.' }
  }

  if (start.getTime() <= Date.now()) {
    return { ok: false, message: 'A slot must start in the future.' }
  }

  return { ok: true, start, end, startTime: start.toISOString(), endTime: end.toISOString() }
}