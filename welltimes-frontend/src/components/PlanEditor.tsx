import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { createMembershipPlan, updateMembershipPlan } from '../api/membership'
import { useToast } from '../context/useToast'
import type { MembershipPlan, MembershipPlanInput } from '../types/api'
import Alert from './Alert'
import Button from './Button'
import Input from './Input'

type PlanEditorProps = {
  plan: MembershipPlan | null
  onCancel: () => void
  onSaved: () => void
}

type PlanFormResult = { ok: true; input: MembershipPlanInput } | { ok: false; message: string }

function parsePlanForm(
  name: string,
  description: string,
  price: string,
  durationDays: string,
  maxActiveBookings: string,
): PlanFormResult {
  if (!name.trim()) {
    return { ok: false, message: 'Enter a plan name.' }
  }

  const priceValue = Number(price)
  if (price.trim() === '' || !Number.isFinite(priceValue) || priceValue < 0) {
    return { ok: false, message: 'Enter a price of zero or more.' }
  }

  const duration = Number(durationDays)
  if (!Number.isInteger(duration) || duration < 1) {
    return { ok: false, message: 'Duration must be a whole number of days, at least 1.' }
  }

  const maxBookings = Number(maxActiveBookings)
  if (!Number.isInteger(maxBookings) || maxBookings < 1) {
    return { ok: false, message: 'Maximum active bookings must be a whole number, at least 1.' }
  }

  return {
    ok: true,
    input: {
      name: name.trim(),
      description: description.trim(),
      price: priceValue,
      durationDays: duration,
      maxActiveBookings: maxBookings,
    },
  }
}

function PlanEditor({ plan, onCancel, onSaved }: PlanEditorProps) {
  const { showToast, showError } = useToast()

  const [name, setName] = useState(plan?.name ?? '')
  const [description, setDescription] = useState(plan?.description ?? '')
  const [price, setPrice] = useState(plan ? String(plan.price) : '')
  const [durationDays, setDurationDays] = useState(plan ? String(plan.durationDays) : '30')
  const [maxActiveBookings, setMaxActiveBookings] = useState(plan ? String(plan.maxActiveBookings) : '3')
  const [isActive, setIsActive] = useState(plan?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const result = parsePlanForm(name, description, price, durationDays, maxActiveBookings)

    if (!result.ok) {
      setError(result.message)
      return
    }

    setSubmitting(true)

    try {
      if (plan) {
        await updateMembershipPlan(plan.id, { ...result.input, isActive })
      } else {
        await createMembershipPlan(result.input)
      }

      showToast({ kind: 'success', message: `Plan "${result.input.name}" saved.` })
      onSaved()
    } catch (err) {
      showError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card mb-4 space-y-4">
      <h2 className="font-bold text-ink">{plan ? 'Edit plan' : 'New plan'}</h2>

      {error && <Alert message={error} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        <Input
          label="Price"
          type="number"
          min={0}
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>

      <Input
        label="Description"
        value={description}
        maxLength={500}
        onChange={(e) => setDescription(e.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Duration in days"
          type="number"
          min={1}
          value={durationDays}
          onChange={(e) => setDurationDays(e.target.value)}
        />
        <Input
          label="Maximum active bookings"
          type="number"
          min={1}
          value={maxActiveBookings}
          onChange={(e) => setMaxActiveBookings(e.target.value)}
        />
      </div>

      {plan && (
        <label className="flex items-center gap-2 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-sea"
          />
          Available to new members
        </label>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save plan'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default PlanEditor