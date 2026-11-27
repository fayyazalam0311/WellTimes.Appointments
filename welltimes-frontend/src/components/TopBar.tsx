import { Bell, Search } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { getInitials } from '../utils/format'

function TopBar() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <header className="flex items-center gap-3 rounded-[22px] border border-white/18 bg-navy/45 px-4 py-3 backdrop-blur-[22px]">
      <label className="relative min-w-0 max-w-md flex-1">
        <span className="sr-only">Search</span>
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soft"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search appointments, doctors..."
          className="w-full rounded-full border border-white/60 bg-white/70 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-soft/70 focus:outline-2 focus:outline-aqua"
        />
      </label>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/70 text-ink transition-colors hover:bg-white"
        >
          <Bell size={18} aria-hidden="true" />
        </button>

        <div className="hidden h-8 w-px bg-white/25 sm:block" />

        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-aqua text-sm font-extrabold text-navy"
          >
            {getInitials(user.fullName)}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-bold text-white">{user.fullName}</p>
            <p className="text-xs text-white/70">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default TopBar