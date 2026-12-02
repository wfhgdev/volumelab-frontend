import { IconButton } from '@/components/atoms/IconButton/IconButton'

export type LogoutButtonVariant = 'icon' | 'pill' | 'menu'

export type LogoutButtonProps = {
  onClick: () => void
  variant?: LogoutButtonVariant
  label?: string
  className?: string
}

function LogoutIcon({ className = '' }: { className?: string }) {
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
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

export function LogoutButton({
  onClick,
  variant = 'icon',
  label = 'Cerrar sesión',
  className = '',
}: LogoutButtonProps) {
  if (variant === 'icon') {
    return (
      <IconButton
        variant="surface"
        size="md"
        ariaLabel={label}
        onClick={onClick}
        className={className}
      >
        <LogoutIcon className="h-5 w-5" />
      </IconButton>
    )
  }

  if (variant === 'menu') {
    return (
      <button type="button" onClick={onClick} className={className}>
        {label}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light ${className}`.trim()}
    >
      <LogoutIcon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  )
}
