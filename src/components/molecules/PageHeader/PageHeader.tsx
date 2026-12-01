import type { ReactNode } from 'react'

export interface PageHeaderProps {
  title: string
  rightAction?: ReactNode
  className?: string
}

export function PageHeader({
  title,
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
      <h1 className="text-[28px] font-bold tracking-tight text-white">
        {title}
      </h1>
      {rightAction ? <div className="shrink-0">{rightAction}</div> : null}
    </header>
  )
}
