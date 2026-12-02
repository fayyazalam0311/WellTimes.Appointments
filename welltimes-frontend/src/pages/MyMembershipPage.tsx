import { useState } from 'react'
import { cancelMembership, getMembershipPlans, getMyMemberships, subscribeToPlan } from '../api/membership'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadError from '../components/LoadError'
import MembershipStatusBadge from '../components/MembershipStatusBadge'
import PageHeader from '../components/PageHeader'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import type { Membership, MembershipPlan } from '../types/api'
import { daysUntil, formatPrice, formatShortDate, parseUtc } from '../utils/format'

const loadActivePlans = () => getMembershipPlans()

function MyMembershipPage() {
  const memberships = useApiData(getMyMemberships)
  const plans = useApiData(loadActivePlans)
  const { showToast, showError } = useToast()
  const confirm = useConfirm()
  const [busyId, setBusyId] = useState<string | null>(null)

  const current = memberships.data?.find((membership) => membership.status === 'Active') ?? null
  const history = (memberships.data ?? []).filter((membership) => membership.status !== 'Active')

  async function handleSubscribe(plan: MembershipPlan) {
    const confirmed = await confirm({
      title: `Subscribe to ${plan.name}?`,
      message: `${formatPrice(plan.price)} for ${plan.durationDays} days. Payments are not processed in this version.`,
      confirmLabel: 'Subscribe',
    })
    if (!confirmed) return

    setBusyId(plan.id)

    try {
      await subscribeToPlan({ planId: plan.id })
      showToast({ kind: 'success', message: `You are now subscribed to ${plan.name}.` })
    } catch (err) {
      showError(err)
    } finally {
      setBusyId(null)
      memberships.reload()
    }
  }

  async function handleCancel(membership: Membership) {
    const confirmed = await confirm({
      title: 'Cancel your membership?',
      message: `Your ${membership.planName} membership will end immediately.`,
      confirmLabel: 'Cancel membership',
      cancelLabel: 'Keep membership',
      tone: 'danger',
    })
    if (!confirmed) return

    setBusyId(membership.id)

    try {
      await cancelMembership(membership.id)
      showToast({ kind: 'success', message: 'Your membership was cancelled.' })
    } catch (err) {
      showError(err)
    } finally {
      setBusyId(null)
      memberships.reload()
    }
  }

  const error = memberships.error ?? plans.error

  return (
    <>
      <PageHeader
        title="Membership"
        subtitle="Choose a plan. Payments and booking limits are not enforced in this version."
      />

      {error && (
        <LoadError
          message={error}
          onRetry={() => {
            memberships.reload()
            plans.reload()
          }}
        />
      )}

      {memberships.loading && !memberships.data && <EmptyState message="Loading your membership..." />}

      {memberships.data && current && (
        <section className="glass-card mb-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-soft">Your current plan</p>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink">{current.planName}</h2>
              <p className="mt-1 text-sm text-soft">
                Valid from {formatShortDate(parseUtc(current.startDateUtc))} to{' '}
                {formatShortDate(parseUtc(current.endDateUtc))}
              </p>
              <p className="text-sm text-soft">{daysUntil(parseUtc(current.endDateUtc))} days remaining</p>
            </div>
            <MembershipStatusBadge status={current.status} />
          </div>

          <p className="mt-3 text-sm text-ink">
            Up to {current.maxActiveBookings} active {current.maxActiveBookings === 1 ? 'booking' : 'bookings'} at a
            time.
          </p>

          <Button
            variant="danger"
            className="mt-4"
            disabled={busyId === current.id}
            onClick={() => handleCancel(current)}
          >
            {busyId === current.id ? 'Cancelling...' : 'Cancel membership'}
          </Button>
        </section>
      )}

      {memberships.data && !current && (
        <div className="mb-6">
          <EmptyState message="You do not have an active membership. Choose a plan below to subscribe." />
        </div>
      )}

      <h2 className="mb-3 text-lg font-extrabold tracking-tight text-ink">Available plans</h2>

      {plans.loading && !plans.data && <EmptyState message="Loading plans..." />}

      {plans.data && plans.data.length === 0 && <EmptyState message="No plans are available right now." />}

      {plans.data && plans.data.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4">
          {plans.data.map((plan) => (
            <li key={plan.id} className="glass-card flex flex-col">
              <h3 className="text-lg font-extrabold tracking-tight text-ink">{plan.name}</h3>
              <p className="mt-1 text-2xl font-extrabold text-sea">{formatPrice(plan.price)}</p>
              <p className="text-sm text-soft">
                for {plan.durationDays} {plan.durationDays === 1 ? 'day' : 'days'}
              </p>
              {plan.description && <p className="mt-3 text-sm text-ink">{plan.description}</p>}
              <p className="mt-2 text-sm text-soft">
                Up to {plan.maxActiveBookings} active {plan.maxActiveBookings === 1 ? 'booking' : 'bookings'}
              </p>

              <div className="mt-auto pt-4">
                <Button
                  className="w-full"
                  disabled={current !== null || busyId === plan.id}
                  onClick={() => handleSubscribe(plan)}
                >
                  {busyId === plan.id ? 'Subscribing...' : current ? 'Already subscribed' : 'Subscribe'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {history.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 text-lg font-extrabold tracking-tight text-ink">Past memberships</h2>
          <ul className="space-y-3">
            {history.map((membership) => (
              <li key={membership.id} className="glass-card flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{membership.planName}</p>
                  <p className="text-sm text-soft">
                    {formatShortDate(parseUtc(membership.startDateUtc))} to{' '}
                    {formatShortDate(parseUtc(membership.endDateUtc))}
                  </p>
                </div>
                <MembershipStatusBadge status={membership.status} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export default MyMembershipPage