import type { InputHTMLAttributes } from 'react'

type SetNumberInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  ariaLabel: string
}

export function SetNumberInput({
  ariaLabel,
  placeholder = '—',
  className = '',
  ...props
}: SetNumberInputProps) {
  return (
    <input
      type="text"
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={`h-10 w-full rounded-xl border border-line bg-surface-2 px-1.5 text-center text-sm font-medium text-white placeholder:text-placeholder transition-colors focus:border-accent-light focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}
