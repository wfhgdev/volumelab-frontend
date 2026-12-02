import { BackButton } from '@/components/atoms/backButton/BackButton'
import { Button } from '@/components/atoms/button/Button'

type SessionHeaderProps = {
  title: string
  subtitle: string
  onBack: () => void
  onCloseSession?: () => void
  isClosing?: boolean
  isClosed?: boolean
}

export function SessionHeader({
  title,
  subtitle,
  onBack,
  onCloseSession,
  isClosing = false,
  isClosed = false,
}: SessionHeaderProps) {
  return (
    <header className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <BackButton onClick={onBack} />
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-white">{title}</h1>
          <p className="truncate text-xs text-muted">{subtitle}</p>
        </div>
      </div>
      {!isClosed && onCloseSession && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isClosing}
          onClick={onCloseSession}
          className="w-auto shrink-0 px-4"
        >
          Cerrar
        </Button>
      )}
    </header>
  )
}
