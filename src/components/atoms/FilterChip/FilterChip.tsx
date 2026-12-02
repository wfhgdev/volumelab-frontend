import type { ButtonHTMLAttributes } from 'react'

export interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  isActive?: boolean
}

export function FilterChip({
  label,
  isActive = false,
  type = 'button',
  className = '',
  ...props
}: FilterChipProps) {
  const stateClasses = isActive
    ? 'bg-accent text-on-accent font-semibold'
    : 'bg-surface text-white font-medium hover:bg-surface-2'

  const classes = [
    'inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm transition-colors cursor-pointer',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light',
    stateClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...props}
      type={type}
      aria-pressed={isActive}
      className={classes}
    >
      {label}
    </button>
  )
}
