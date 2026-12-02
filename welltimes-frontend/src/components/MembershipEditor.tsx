import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { CalendarDays } from 'lucide-react'
import { updateMembership } from '../api/membership'
import { useToast } from '../context/useToast'
import type { Membership, MembershipPlan } from '../types/api'
import { parseUtc, toDateInputValue } from '../utils/format'
import Alert from './Alert'
import Button from './Button'
import Input from './Input'
import Select from './Select'

type MembershipEditorProps = {
  membership: Membership
  plans: MembershipPlan[]
  onCancel: () => void
  onSaved: () => void
}

function MembershipEditor({ membership, plans, onCancel, onSaved }: MembershipEditorProps) {
  const { showToast, showError } = useToast()

  const [planId, setPlanId] = useState(membership.planId)
  const [endDate, setEndDate] = useState(() => toDateInputValue(parseUtc(membership.endDateUtc)))
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!endDate) {
      setError('Choose an end date.')
      return
    }

    const end = new Date(`${endDate}T23:59:00`)

    if (end.getTime() <= parseUtc(membership.startDateUtc).getTime()) {
      setError('The end date must be after the membership start date.')
      return
    }

    setSubmitting(true)

    try {
      await updateMembership(membership.id, { planId, endDate: end.toISOString() })
      showToast({ kind: 'success', message: `Membership updated for ${membership.userFullName}.` })
      onSaved()
    } catch (err) {
      showError(err)
    } finally {
      setSubmitting(false)
    }
  }

  const options = plans.map((plan) => ({
    value: plan.id,
    label: plan.isActive ? plan.name : `${plan.name} (inactive)`,
  }))

  return (
    <form onSubmit={handleSubmit} className="glass-card space-y-4">
      <h2 className="font-bold text-ink">Edit membership for {membership.userFullName}</h2>

      {error && <Alert message={error} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Plan" value={planId} options={options} onChange={(e) => setPlanId(e.target.value)} />
        <Input
          label="Ends on"
          type="date"
          icon={<CalendarDays size={18} />}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      <p className="text-sm text-soft">The membership ends at the end of the chosen day, in your local time.</p>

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

export default MembershipEditor