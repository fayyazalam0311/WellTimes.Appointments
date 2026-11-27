export type ButtonVariant = 'dark' | 'ghost' | 'danger' | 'outline'

const variantStyles: Record<ButtonVariant, string> = {
  dark: 'bg-ink text-white shadow-[0_8px_20px_-8px_rgba(11,42,60,0.6)] hover:bg-navy',
  ghost: 'border border-white/60 bg-white/40 text-ink hover:bg-white/60',
  danger: 'bg-danger/12 text-danger hover:bg-danger/20',
  outline: 'border border-slate-300 bg-white text-ink hover:bg-slate-50',
}

export function buttonClasses(variant: ButtonVariant = 'dark', className = ''): string {
  return `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantStyles[variant]} ${className}`
}