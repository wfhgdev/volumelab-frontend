import type { ReactNode } from 'react'

export interface PageHeaderProps {
  title: string
  leftAction?: ReactNode
  rightAction?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  leftAction,
  rightAction,
  className = '',
}: PageHeaderProps) {
  const classes = [
    'items-center gap-4',
    leftAction && !rightAction
      ? 'grid grid-cols-[minmax(2.75rem,1fr)_minmax(0,auto)_minmax(2.75rem,1fr)]'
      : 'flex justify-between',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <header className={classes}>
      {leftAction ? <div className="shrink-0">{leftAction}</div> : null}
      <h1
        className={`min-w-0 flex-1 truncate text-[28px] font-bold tracking-tight text-white ${
          leftAction ? 'text-center' : ''
        }`.trim()}
      >
        {title}
      </h1>
      {rightAction ? <div className="shrink-0">{rightAction}</div> : null}
    </header>
  )
}
