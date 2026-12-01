import type { ButtonHTMLAttributes } from 'react'

export type IconButtonVariant = 'surface' | 'surface-accent'

export type IconButtonSize = 'sm' | 'md'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ariaLabel: string
  variant?: IconButtonVariant
  size?: IconButtonSize
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  surface: 'bg-surface text-white hover:bg-surface-2',
  'surface-accent': 'bg-surface-2 text-accent hover:bg-line',
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'h-10 w-10',
  md: 'h-11 w-11',
}

export function IconButton({
  ariaLabel,
  variant = 'surface-accent',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}: IconButtonProps) {
  const classes = [
    'inline-flex shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...props}
      type={type}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </button>
  )
}
