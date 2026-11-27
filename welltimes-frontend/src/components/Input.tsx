import type { InputHTMLAttributes, ReactNode } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  icon?: ReactNode
}

function Input({ label, error, icon, id, className = '', ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-semibold text-ink">
        {label}
      </label>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-soft">
            {icon}
          </span>
        )}

        <input
          id={inputId}
          className={`block w-full rounded-[14px] border bg-white/60 py-3 pr-3.5 text-sm text-ink placeholder:text-soft/70 focus:outline-2 focus:outline-offset-1 focus:outline-aqua ${
            icon ? 'pl-11' : 'pl-3.5'
          } ${error ? 'border-danger' : 'border-white/70'} ${className}`}
          {...props}
        />
      </div>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}

export default Input