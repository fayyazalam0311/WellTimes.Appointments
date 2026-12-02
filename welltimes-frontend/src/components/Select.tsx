import type { SelectHTMLAttributes } from 'react'

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  options: SelectOption[]
  error?: string
}

function Select({ label, options, error, id, className = '', ...props }: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="space-y-1.5">
      <label htmlFor={selectId} className="block text-sm font-semibold text-ink">
        {label}
      </label>

      <select
        id={selectId}
        className={`block w-full rounded-[14px] border bg-white/60 px-3.5 py-3 text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-aqua ${
          error ? 'border-danger' : 'border-white/70'
        } ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}

export default Select