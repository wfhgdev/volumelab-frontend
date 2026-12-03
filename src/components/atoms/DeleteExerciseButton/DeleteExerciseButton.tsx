import { IconButton } from '@/components/atoms/IconButton/IconButton'

export type DeleteExerciseButtonProps = {
  onClick: () => void
  disabled?: boolean
  className?: string
}

function TrashIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  )
}

export function DeleteExerciseButton({
  onClick,
  disabled = false,
  className = '',
}: DeleteExerciseButtonProps) {
  return (
    <IconButton
      variant="surface"
      size="md"
      ariaLabel="Desactivar ejercicio"
      disabled={disabled}
      onClick={onClick}
      className={`hover:text-danger focus-visible:text-danger focus-visible:outline-danger! ${className}`.trim()}
    >
      <TrashIcon className="h-5 w-5" />
    </IconButton>
  )
}
