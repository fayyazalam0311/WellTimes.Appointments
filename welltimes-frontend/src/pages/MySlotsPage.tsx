import { useState } from 'react'
import { deleteSlot, getMySlots } from '../api/appointments'
import Badge from '../components/Badge'
import Button from '../components/Button'
import DateBadge from '../components/DateBadge'
import EmptyState from '../components/EmptyState'
import LinkButton from '../components/LinkButton'
import LoadError from '../components/LoadError'
import PageHeader from '../components/PageHeader'
import SlotEditor from '../components/SlotEditor'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import type { Slot } from '../types/api'
import { formatTime, formatWeekdayDate, parseUtc } from '../utils/format'

function MySlotsPage() {
  const { data: slots, error, loading, reload } = useApiData(getMySlots)
  const { showToast, showError } = useToast()
  const confirm = useConfirm()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(slot: Slot) {
    const start = parseUtc(slot.startTimeUtc)

    const confirmed = await confirm({
      title: 'Delete this slot?',
      message: `The slot on ${formatWeekdayDate(start)} at ${formatTime(start)} will be removed. This cannot be undone.`,
      confirmLabel: 'Delete slot',
      tone: 'danger',
    })
    if (!confirmed) return

    setDeletingId(slot.id)

    try {
      await deleteSlot(slot.id)
      showToast({ kind: 'success', message: 'Slot deleted.' })
    } catch (err) {
      showError(err)
    } finally {
      setDeletingId(null)
      reload()
    }
  }

  return (
    <>
      <PageHeader
        title="My slots"
        subtitle="You can change the time of any upcoming slot. Only open slots can be deleted."
        actions={<LinkButton to="/slots/new">Create slot</LinkButton>}
      />

      {error && <LoadError message={error} onRetry={reload} />}

      {loading && !slots && <EmptyState message="Loading your slots..." />}

      {slots && slots.length === 0 && (
        <EmptyState message="You have no upcoming slots. Create one so patients can book you." />
      )}

      {slots && slots.length > 0 && (
        <ul className="space-y-3">
          {slots.map((slot) => {
            const start = parseUtc(slot.startTimeUtc)
            const end = parseUtc(slot.endTimeUtc)
            const label = `${formatWeekdayDate(start)} at ${formatTime(start)}`

            if (editingId === slot.id) {
              return (
                <li key={slot.id}>
                  <SlotEditor
                    slot={slot}
                    onCancel={() => setEditingId(null)}
                    onSaved={() => {
                      setEditingId(null)
                      reload()
                    }}
                  />
                </li>
              )
            }

            return (
              <li key={slot.id} className="glass-card flex flex-wrap items-center gap-4">
                <DateBadge date={start} />

                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{formatWeekdayDate(start)}</p>
                  <p className="text-sm text-soft">
                    {formatTime(start)} to {formatTime(end)}
                  </p>
                </div>

                <Badge tone={slot.isBooked ? 'neutral' : 'success'}>
                  {slot.isBooked ? 'Booked' : 'Open'}
                </Badge>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    aria-label={`Edit slot on ${label}`}
                    onClick={() => setEditingId(slot.id)}
                  >
                    Edit
                  </Button>

                  {!slot.isBooked && (
                    <Button
                      variant="danger"
                      aria-label={`Delete slot on ${label}`}
                      disabled={deletingId === slot.id}
                      onClick={() => handleDelete(slot)}
                    >
                      {deletingId === slot.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default MySlotsPage