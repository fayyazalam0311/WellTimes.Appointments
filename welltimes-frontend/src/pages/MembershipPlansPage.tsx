import { useCallback, useState } from 'react'
import { Search } from 'lucide-react'
import { deleteMembershipPlan, searchMembershipPlans } from '../api/membership'
import Badge from '../components/Badge'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import LoadError from '../components/LoadError'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import PlanEditor from '../components/PlanEditor'
import Select from '../components/Select'
import { useConfirm } from '../context/useConfirm'
import { useToast } from '../context/useToast'
import { useApiData } from '../hooks/useApiData'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import type { MembershipPlan } from '../types/api'
import { formatPrice } from '../utils/format'

const PAGE_SIZE = 8

type ActiveFilter = 'all' | 'active' | 'inactive'

const filterOptions = [
  { value: 'all', label: 'All plans' },
  { value: 'active', label: 'Active only' },
  { value: 'inactive', label: 'Inactive only' },
]

function MembershipPlansPage() {
  const { showToast, showError } = useToast()
  const confirm = useConfirm()

  const [term, setTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all')
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const debouncedTerm = useDebouncedValue(term.trim())

  const loader = useCallback(
    () =>
      searchMembershipPlans({
        term: debouncedTerm,
        isActive: activeFilter === 'all' ? undefined : activeFilter === 'active',
        page,
        pageSize: PAGE_SIZE,
      }),
    [debouncedTerm, activeFilter, page],
  )

  const { data, error, loading, reload } = useApiData(loader)

  function handleTermChange(value: string) {
    setTerm(value)
    setPage(1)
  }

  function handleFilterChange(value: string) {
    setActiveFilter(value as ActiveFilter)
    setPage(1)
  }

  async function handleDeactivate(plan: MembershipPlan) {
    const confirmed = await confirm({
      title: 'Deactivate this plan?',
      message: `"${plan.name}" will no longer be offered to new members. People who already have it keep their membership until it ends.`,
      confirmLabel: 'Deactivate plan',
      tone: 'danger',
    })
    if (!confirmed) return

    setBusyId(plan.id)

    try {
      await deleteMembershipPlan(plan.id)
      showToast({ kind: 'success', message: `"${plan.name}" was deactivated.` })
    } catch (err) {
      showError(err)
    } finally {
      setBusyId(null)
      reload()
    }
  }

  const hasFilters = debouncedTerm !== '' || activeFilter !== 'all'

  return (
    <>
      <PageHeader
        title="Membership plans"
        subtitle="Create the plans patients can subscribe to. Deactivating a plan keeps existing memberships."
        actions={
          <Button
            onClick={() => {
              setEditingId(null)
              setCreating(true)
            }}
          >
            New plan
          </Button>
        }
      />

      {creating && (
        <PlanEditor
          plan={null}
          onCancel={() => setCreating(false)}
          onSaved={() => {
            setCreating(false)
            reload()
          }}
        />
      )}

      <div className="glass-card mb-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <Input
          label="Search"
          type="search"
          placeholder="Search by name or description"
          icon={<Search size={18} />}
          value={term}
          onChange={(e) => handleTermChange(e.target.value)}
        />
        <Select
          label="Status"
          value={activeFilter}
          options={filterOptions}
          onChange={(e) => handleFilterChange(e.target.value)}
        />
      </div>

      {error && <LoadError message={error} onRetry={reload} />}

      {loading && !data && <EmptyState message="Loading plans..." />}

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
          message={hasFilters ? 'No plans match your search.' : 'No plans yet. Create one with the New plan button.'}
        />
      )}

      {data && data.items.length > 0 && (
        <ul className="space-y-3">
          {data.items.map((plan) =>
            editingId === plan.id ? (
              <li key={plan.id}>
                <PlanEditor
                  plan={plan}
                  onCancel={() => setEditingId(null)}
                  onSaved={() => {
                    setEditingId(null)
                    reload()
                  }}
                />
              </li>
            ) : (
              <li key={plan.id} className="glass-card flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-ink">{plan.name}</p>
                    <Badge tone={plan.isActive ? 'success' : 'neutral'}>
                      {plan.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  {plan.description && <p className="text-sm text-soft">{plan.description}</p>}
                  <p className="mt-1 text-sm text-ink">
                    {formatPrice(plan.price)} for {plan.durationDays} {plan.durationDays === 1 ? 'day' : 'days'}, up
                    to {plan.maxActiveBookings} active {plan.maxActiveBookings === 1 ? 'booking' : 'bookings'}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    aria-label={`Edit plan ${plan.name}`}
                    onClick={() => {
                      setCreating(false)
                      setEditingId(plan.id)
                    }}
                  >
                    Edit
                  </Button>

                  {plan.isActive && (
                    <Button
                      variant="danger"
                      aria-label={`Deactivate plan ${plan.name}`}
                      disabled={busyId === plan.id}
                      onClick={() => handleDeactivate(plan)}
                    >
                      {busyId === plan.id ? 'Working...' : 'Deactivate'}
                    </Button>
                  )}
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      {data && data.totalCount > 0 && (
        <Pagination page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPageChange={setPage} />
      )}
    </>
  )
}

export default MembershipPlansPage