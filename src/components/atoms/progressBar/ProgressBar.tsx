type ProgressBarProps = {
  value: number
  max?: number
  label: string
  className?: string
}

export function ProgressBar({ value, max = 100, label, className = '' }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100
  const clampedValue = Math.min(Math.max(value, 0), safeMax)
  const percentage = Math.round((clampedValue / safeMax) * 100)

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clampedValue}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      className={`h-2 w-full overflow-hidden rounded-full bg-surface-2 ${className}`}
    >
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}
