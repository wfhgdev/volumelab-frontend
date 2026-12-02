import type { ReactNode } from 'react'

type FieldWrapperProps = {
  id: string
  label: string
  error?: string
  showLabel?: boolean
  requiredMark?: boolean
  className?: string
  children: ReactNode
}

export function FieldWrapper({
  id,
  label,
  error,
  showLabel = false,
  requiredMark = false,
  className = '',
  children,
}: FieldWrapperProps) {
  const errorId = `${id}-error`

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={
          showLabel
            ? 'mb-1.5 block text-xs font-medium tracking-[0.05em] text-placeholder'
            : 'sr-only'
        }
      >
        {label}
        {showLabel && requiredMark && (
          <span className="ml-1 text-accent-light" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
