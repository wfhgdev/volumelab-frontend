import type { ReactNode } from 'react'

type BadgeProps = {
  children: ReactNode
  className?: string
}

export function Badge({ children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-accent/25 bg-accent-soft px-3.5 py-1 text-xs font-medium tracking-[0.03em] text-accent-light ${className}`}
    >
      {children}
    </span>
  )
}
