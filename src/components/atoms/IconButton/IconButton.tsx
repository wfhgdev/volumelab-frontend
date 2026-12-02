import type { ComponentPropsWithRef } from 'react'
import './IconButton.css'

export type IconButtonVariant = 'transparent' | 'surface' | 'surface-accent'
export type IconButtonSize = 'sm' | 'md'

type AccessibleLabel =
  | { ariaLabel: string; label?: string }
  | { ariaLabel?: string; label: string }

export type IconButtonProps = ComponentPropsWithRef<'button'> & AccessibleLabel & {
  variant?: IconButtonVariant
  size?: IconButtonSize
}

export function IconButton({
  ariaLabel,
  label,
  variant = label === undefined ? 'surface-accent' : 'transparent',
  size = 'md',
  type = 'button',
  className = '',
  title,
  children,
  ...props
}: IconButtonProps) {
  const accessibleLabel = ariaLabel ?? label
  const classes = ['icon-button', `icon-button--${variant}`, `icon-button--${size}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...props}
      type={type}
      aria-label={accessibleLabel}
      title={title ?? accessibleLabel}
      className={classes}
    >
      {children}
    </button>
  )
}
