import { Button } from '@/components/atoms/button/Button'
import { IconButton } from '@/components/atoms/IconButton/IconButton'

type SessionHeaderProps = {
  title: string
  subtitle: string
  onBack: () => void
  onEditSession?: () => void
  onCloseSession?: () => void
  isClosing?: boolean
  isClosed?: boolean
  isReadOnly?: boolean
}

export function SessionHeader({
  title,
  subtitle,
  onBack,
  onEditSession,
  onCloseSession,
  isClosing = false,
  isClosed = false,
  isReadOnly = isClosed,
}: SessionHeaderProps) {
  const isEditable = !isClosed && Boolean(onEditSession)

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

      {isEditable ? (
        <>
          <h1 className="sr-only">{title}</h1>
          <button
            type="button"
            onClick={onEditSession}
            aria-label="Editar datos de la sesión"
            className="group min-w-0 flex-1 cursor-pointer rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="min-w-0 truncate text-[19px] font-semibold leading-tight text-white transition-colors group-hover:text-accent-light">
                {title}
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0 text-muted transition-colors group-hover:text-accent-light"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
              </svg>
            </span>
            <span className="block truncate text-[13px] text-muted">{subtitle}</span>
          </button>
        </>
      ) : (
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[19px] font-semibold leading-tight text-white">{title}</h1>
          <p className="truncate text-[13px] text-muted">{subtitle}</p>
        </div>
      )}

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
