import { Info } from 'lucide-react'

type NoticeProps = {
  message: string
}

function Notice({ message }: NoticeProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-[14px] border border-amber-300 bg-amber-50 px-3.5 py-3 text-sm font-medium text-amber-900"
    >
      <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}

export default Notice