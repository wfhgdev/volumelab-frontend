import type { ButtonHTMLAttributes } from 'react'

export interface TabItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  isActive?: boolean
  controlsId?: string
}

export function TabItem({
  label,
  isActive = false,
  controlsId,
  type = 'button',
  className = '',
  ...props
}: TabItemProps) {
  const stateClasses = isActive
    ? 'text-accent-light font-semibold'
    : 'text-muted font-medium hover:text-white'

  const classes = [
    'relative flex-1 min-h-11 pb-3 pt-2 text-center text-sm transition-colors cursor-pointer',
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
      role="tab"
      aria-selected={isActive}
      aria-controls={controlsId}
      className={classes}
    >
      {label}
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
        />
      )}
    </button>
  )
}
