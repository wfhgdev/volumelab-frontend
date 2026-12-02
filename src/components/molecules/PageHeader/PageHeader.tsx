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
    'flex items-center justify-between gap-4',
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
