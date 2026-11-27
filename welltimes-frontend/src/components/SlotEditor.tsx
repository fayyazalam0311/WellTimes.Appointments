import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import { updateSlot } from '../api/appointments'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import type { Slot } from '../types/api'
import {
  formatTime,
  formatWeekdayDate,
  parseUtc,
  toDateInputValue,
  toTimeInputValue,
} from '../utils/format'
import { buildSlotRange } from '../utils/slotForm'
import Alert from './Alert'
import Button from './Button'
import Input from './Input'

type SlotEditorProps = {
  slot: Slot
  onCancel: () => void
  onSaved: () => void
}

function SlotEditor({ slot, onCancel, onSaved }: SlotEditorProps) {
  const { showToast, showError } = useToast()
  const confirm = useConfirm()

  const [date, setDate] = useState(() => toDateInputValue(parseUtc(slot.startTimeUtc)))
  const [startTime, setStartTime] = useState(() => toTimeInputValue(parseUtc(slot.startTimeUtc)))
  const [endTime, setEndTime] = useState(() => toTimeInputValue(parseUtc(slot.endTimeUtc)))
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const range = buildSlotRange(date, startTime, endTime)

    if (!range.ok) {
      setError(range.message)
      return
    }

    if (slot.isBooked) {
      const confirmed = await confirm({
        title: 'Move a booked appointment?',
        message:
          'A patient has booked this slot. Their appointment will move to the new time. They are not notified automatically, so please contact them.',
        confirmLabel: 'Move appointment',
      })
      if (!confirmed) return
    }

    setSubmitting(true)

    try {
      await updateSlot(slot.id, { startTime: range.startTime, endTime: range.endTime })
      showToast({
        kind: 'success',
        message: `Slot moved to ${formatWeekdayDate(range.start)}, ${formatTime(range.start)} to ${formatTime(range.end)}.`,
      })
      onSaved()
    } catch (err) {
      showError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card space-y-4">
      <h2 className="font-bold text-ink">Change time</h2>

      {slot.isBooked && (
        <p className="rounded-[14px] border border-sea/25 bg-sea/10 px-3.5 py-3 text-sm font-medium text-ink">
          This slot is booked. If you change its time, the patient&apos;s appointment moves with it.
        </p>
      )}

      {error && <Alert message={error} />}

      <Input
        label="Date"
        type="date"
        min={toDateInputValue(new Date())}
        icon={<CalendarDays size={18} />}
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Start time"
          type="time"
          icon={<Clock size={18} />}
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
        <Input
          label="End time"
          type="time"
          icon={<Clock size={18} />}
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save changes'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default SlotEditor