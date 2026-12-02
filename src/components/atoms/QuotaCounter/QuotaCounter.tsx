export type QuotaCounterProps = {
  current: number
  max: number
  label: string
  className?: string
}

export function QuotaCounter({
  current,
  max,
  label,
  className = '',
}: QuotaCounterProps) {
  return (
    <div
      role="group"
      aria-label={`${current} de ${max} ${label}`}
      className={`flex shrink-0 flex-col items-center justify-center text-center text-xs leading-tight text-muted ${className}`.trim()}
    >
      <span aria-hidden="true" className="font-medium">
        {current}/{max}
      </span>
      <span aria-hidden="true">{label}</span>
    </div>
  )
}
