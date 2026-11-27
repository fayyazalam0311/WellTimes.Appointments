import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { navigationByRole, portalLabel } from '../navigation'
import Logo from './Logo'

function Sidebar() {
  const { user, logout } = useAuth()

  if (!user) return null

  const items = navigationByRole[user.role]

  return (
    <aside className="flex flex-wrap items-center gap-3 rounded-[26px] border border-white/18 bg-navy/55 p-4 text-white backdrop-blur-[22px] min-[820px]:sticky min-[820px]:top-[18px] min-[820px]:h-[calc(100vh-36px)] min-[820px]:flex-col min-[820px]:flex-nowrap min-[820px]:items-stretch min-[820px]:gap-0 min-[820px]:p-5">
      <div>
        <Logo tone="light" />
        <span className="mt-3 hidden w-fit rounded-full bg-aqua/20 px-3 py-1 text-xs font-bold text-aqua-bright min-[820px]:block">
          {portalLabel[user.role]}
        </span>
      </div>

      <p className="mb-2 mt-8 hidden px-3 text-xs font-bold text-white/60 min-[820px]:block">Menu</p>

      <nav aria-label="Main" className="flex flex-wrap gap-2 min-[820px]:flex-col min-[820px]:gap-1">
        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-full px-4 py-3 text-sm transition-colors ${
                isActive
                  ? 'bg-linear-to-r from-[#1aa7c7] to-[#2cc0dd] font-bold text-white shadow-[0_8px_20px_-8px_rgba(34,184,212,0.8)]'
                  : 'font-semibold text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="ml-auto min-[820px]:ml-0 min-[820px]:mt-auto min-[820px]:border-t min-[820px]:border-white/15 min-[820px]:pt-4">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  )
}

export default Sidebar