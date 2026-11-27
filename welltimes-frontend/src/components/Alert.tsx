import { CircleAlert } from 'lucide-react'

type AlertProps = {
  message: string
}

function Alert({ message }: AlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[14px] border border-danger/25 bg-danger/10 px-3.5 py-3 text-sm font-medium text-danger"
    >
      <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}

export default Alert