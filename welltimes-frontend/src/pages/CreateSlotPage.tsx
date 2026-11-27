import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import { createSlot } from '../api/appointments'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'
import { formatTime, formatWeekdayDate, toDateInputValue } from '../utils/format'
import { buildSlotRange } from '../utils/slotForm'

function CreateSlotPage() {
  const { showToast, showError } = useToast()

  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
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

    setSubmitting(true)

    try {
      await createSlot({ startTime: range.startTime, endTime: range.endTime })
      showToast({
        kind: 'success',
        message: `Slot published for ${formatWeekdayDate(range.start)}, ${formatTime(range.start)} to ${formatTime(range.end)}.`,
      })
      setStartTime('')
      setEndTime('')
    } catch (err) {
      showError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Create slot"
        subtitle="Publish a time when patients can book you. Times are in your local time zone."
      />

      <form onSubmit={handleSubmit} className="glass-card max-w-xl space-y-4">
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

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Publishing...' : 'Publish slot'}
        </Button>
      </form>
    </>
  )
}

export default CreateSlotPage