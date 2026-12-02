import type { ReactNode } from 'react'

type SectionHeaderProps = {
  eyebrow: string
  title: string
  description?: string
  action?: ReactNode
  align?: 'start' | 'center'
  wrap?: boolean
  gap?: 'sm' | 'md' | 'lg'
  className?: string
}

const ALIGN_CLASSES = {
  start: 'items-start',
  center: 'items-center',
} as const

const GAP_CLASSES = {
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
} as const

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = 'start',
  wrap = false,
  gap = 'md',
  className = '',
}: SectionHeaderProps) {
  return (
    <div
      className={`flex justify-between ${wrap ? 'flex-wrap' : ''} ${ALIGN_CLASSES[align]} ${GAP_CLASSES[gap]} ${className}`}
    >
      <div>
        <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
