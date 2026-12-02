import type { ExerciseType } from '@/types/catalog'

export type ExerciseTypeIconProps = {
  type: ExerciseType
  className?: string
}

export function ExerciseTypeIcon({
  type,
  className = '',
}: ExerciseTypeIconProps) {
  const iconClassName = `h-6 w-6 shrink-0 text-accent ${className}`.trim()

  if (type === 'ISOMETRICO') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={iconClassName}
      >
        <path d="M19.5 18.5H7.5C5.4 18.5 4.2 17 4.5 14.9L5.9 8.2C6.2 6.6 7.4 5.5 9 5.5H10.5C11.9 5.5 12.8 6.5 12.6 7.8C12.4 9 11.4 9.7 10.2 9.7H9.4L8.8 13.4C10.2 10.4 13.2 9.6 15.8 11C18.1 12.2 19.5 14.5 19.5 17.3V18.5Z" />
        <path d="M10.5 15.6C12 14.6 14 14.6 15.5 15.5" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={iconClassName}
    >
      <rect x="3.5" y="10.75" width="17" height="2.5" rx="1" />
      <rect x="1.5" y="8.75" width="2.5" height="6.5" rx="1.25" />
      <rect x="5" y="6" width="3" height="12" rx="1.5" />
      <rect x="16" y="6" width="3" height="12" rx="1.5" />
      <rect x="20" y="8.75" width="2.5" height="6.5" rx="1.25" />
    </svg>
  )
}
