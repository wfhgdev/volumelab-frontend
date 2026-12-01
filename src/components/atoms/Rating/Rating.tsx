import { formatRatingValue } from '@/utils/exerciseFormatters'

export type RatingProps = {
  value: number
  className?: string
}

export function Rating({ value, className = '' }: RatingProps) {
  const formattedValue = formatRatingValue(value)

  return (
    <span
      role="img"
      aria-label={`Valoración ${formattedValue} de 5`}
      className={`inline-flex items-center gap-1 text-sm font-medium text-accent ${className}`.trim()}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0 fill-current"
      >
        <path d="M12 2.25l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.14l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z" />
      </svg>
      <span aria-hidden="true">{formattedValue}</span>
    </span>
  )
}
