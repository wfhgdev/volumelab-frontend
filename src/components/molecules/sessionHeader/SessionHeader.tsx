import { Button } from '@/components/atoms/button/Button'
import { IconButton } from '@/components/atoms/IconButton/IconButton'

type SessionHeaderProps = {
  title: string
  subtitle: string
  onBack: () => void
  onCloseSession?: () => void
  isClosing?: boolean
  isClosed?: boolean
  isReadOnly?: boolean
}

export function SessionHeader({
  title,
  subtitle,
  onBack,
  onCloseSession,
  isClosing = false,
  isClosed = false,
  isReadOnly = isClosed,
}: SessionHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <IconButton
        variant="surface"
        size="md"
        ariaLabel="Volver"
        onClick={onBack}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </IconButton>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[19px] font-semibold leading-tight text-white">{title}</h1>
        <p className="truncate text-[13px] text-muted">{subtitle}</p>
      </div>

      {!isReadOnly && onCloseSession && (
        <Button
          type="button"
          variant="outline"
          size="compact"
          fullWidth={false}
          disabled={isClosing}
          onClick={onCloseSession}
          className="shrink-0"
        >
          Cerrar
        </Button>
      )}
    </header>
  )
}
