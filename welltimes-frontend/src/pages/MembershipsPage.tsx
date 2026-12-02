import { useCallback, useState } from 'react'
import { Search } from 'lucide-react'
import { cancelMembership, getMembershipPlans, searchMemberships } from '../api/membership'
import Button from '../components/Button'
import EmailLink from '../components/EmailLink'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import LoadError from '../components/LoadError'
import MembershipEditor from '../components/MembershipEditor'
import MembershipStatusBadge from '../components/MembershipStatusBadge'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import Select from '../components/Select'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import type { Membership, MembershipStatus } from '../types/api'
import { formatPrice, formatShortDate, parseUtc } from '../utils/format'

const PAGE_SIZE = 8

const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Expired', label: 'Expired' },
  { value: 'Cancelled', label: 'Cancelled' },
]

const loadAllPlans = () => getMembershipPlans(true)

function MembershipsPage() {
  const { showToast, showError } = useToast()
  const confirm = useConfirm()

  const [term, setTerm] = useState('')
  const [status, setStatus] = useState('')
  const [planId, setPlanId] = useState('')
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const debouncedTerm = useDebouncedValue(term.trim())
  const plans = useApiData(loadAllPlans)

  const loader = useCallback(
    () =>
      searchMemberships({
        term: debouncedTerm,
        status: status === '' ? undefined : (status as MembershipStatus),
        planId: planId === '' ? undefined : planId,
        page,
        pageSize: PAGE_SIZE,
      }),
    [debouncedTerm, status, planId, page],
  )

  const { data, error, loading, reload } = useApiData(loader)

  const planOptions = [
    { value: '', label: 'All plans' },
    ...(plans.data ?? []).map((plan) => ({ value: plan.id, label: plan.name })),
  ]

  async function handleCancel(membership: Membership) {
    const confirmed = await confirm({
      title: 'Cancel this membership?',
      message: `${membership.userFullName}'s ${membership.planName} membership will be cancelled immediately.`,
      confirmLabel: 'Cancel membership',
      cancelLabel: 'Keep membership',
      tone: 'danger',
    })
    if (!confirmed) return

    setBusyId(membership.id)

    try {
      await cancelMembership(membership.id)
      showToast({ kind: 'success', message: 'The membership was cancelled.' })
    } catch (err) {
      showError(err)
    } finally {
      setBusyId(null)
      reload()
    }
  }

  const hasFilters = debouncedTerm !== '' || status !== '' || planId !== ''

  return (
    <>
      <PageHeader
        title="Memberships"
        subtitle="Search members, change a plan or end date, or cancel a membership."
      />

      <div className="glass-card mb-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_200px]">
        <Input
          label="Search"
          type="search"
          placeholder="Member name, email or plan"
          icon={<Search size={18} />}
          value={term}
          onChange={(e) => {
            setTerm(e.target.value)
            setPage(1)
          }}
        />
        <Select
          label="Status"
          value={status}
          options={statusOptions}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
        />
        <Select
          label="Plan"
          value={planId}
          options={planOptions}
          onChange={(e) => {
            setPlanId(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {error && <LoadError message={error} onRetry={reload} />}

      {loading && !data && <EmptyState message="Loading memberships..." />}

      {data && data.items.length === 0 && page > 1 && (
        <div className="space-y-3">
          <EmptyState message="There are no more results on this page." />
          <Button variant="ghost" onClick={() => setPage(1)}>
            Go to the first page
          </Button>
        </div>
      )}

      {data && data.items.length === 0 && page === 1 && (
        <EmptyState
          message={hasFilters ? 'No memberships match your search.' : 'No one has subscribed to a plan yet.'}
        />
      )}

      {data && data.items.length > 0 && (
        <ul className="space-y-3">
          {data.items.map((membership) => {
            if (editingId === membership.id) {
              return (
                <li key={membership.id}>
                  <MembershipEditor
                    membership={membership}
                    plans={plans.data ?? []}
                    onCancel={() => setEditingId(null)}
                    onSaved={() => {
                      setEditingId(null)
                      reload()
                    }}
                  />
                </li>
              )
            }

            const start = parseUtc(membership.startDateUtc)
            const end = parseUtc(membership.endDateUtc)

            return (
              <li key={membership.id} className="glass-card flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">{membership.userFullName}</p>
                  <EmailLink email={membership.userEmail} />
                  <p className="text-sm text-ink">
                    {membership.planName} ({formatPrice(membership.planPrice)})
                  </p>
                  <p className="text-sm text-soft">
                    {formatShortDate(start)} to {formatShortDate(end)}
                  </p>
                </div>

                <MembershipStatusBadge status={membership.status} />

                {membership.status !== 'Cancelled' && (
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      aria-label={`Edit membership of ${membership.userFullName}`}
                      onClick={() => setEditingId(membership.id)}
                    >
                      Edit
                    </Button>

                    {membership.status === 'Active' && (
                      <Button
                        variant="danger"
                        aria-label={`Cancel membership of ${membership.userFullName}`}
                        disabled={busyId === membership.id}
                        onClick={() => handleCancel(membership)}
                      >
                        {busyId === membership.id ? 'Cancelling...' : 'Cancel'}
                      </Button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {data && data.totalCount > 0 && (
        <Pagination page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPageChange={setPage} />
      )}
    </>
  )
}

export default MembershipsPage