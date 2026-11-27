import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

type StatCardProps = {
  icon: LucideIcon
  value: string
  label: string
  hint?: string
}

function StatCard({ icon: Icon, value, label, hint }: StatCardProps) {
  return (
    <motion.div whileHover={{ y: -5 }} className="glass-card">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sea shadow-sm">
        <Icon size={20} aria-hidden="true" />
      </div>
      <p className="mt-4 text-[30px] font-extrabold leading-none tracking-tight text-ink">{value}</p>
      <p className="mt-2 font-bold text-ink">{label}</p>
      {hint && <p className="mt-0.5 text-sm text-soft">{hint}</p>}
    </motion.div>
  )
}

export default StatCard