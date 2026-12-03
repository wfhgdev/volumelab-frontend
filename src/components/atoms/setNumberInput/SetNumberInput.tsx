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
      className={`h-10 w-full min-w-0 rounded-xl border border-transparent bg-surface-2 px-1.5 text-center text-base font-semibold text-white placeholder:text-disabled transition-colors focus:border-accent-light focus:outline-none disabled:cursor-not-allowed ${className}`.trim()}
      {...props}
    />
  )
}
