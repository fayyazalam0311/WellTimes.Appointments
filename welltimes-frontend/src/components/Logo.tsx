import { HeartPulse } from 'lucide-react'

type LogoProps = {
  tone?: 'dark' | 'light'
}

function Logo({ tone = 'dark' }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-sea to-aqua text-white shadow-[0_6px_16px_-6px_rgba(14,116,144,0.7)]">
        <HeartPulse size={20} aria-hidden="true" />
      </div>
      <span
        className={`text-lg font-extrabold tracking-tight ${tone === 'dark' ? 'text-ink' : 'text-white'}`}
      >
        WellTimes
      </span>
    </div>
  )
}

export default Logo