import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/atoms/Button/Button'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import type { ExportFormat } from '@/types/training'

type SessionHeaderProps = {
  title: string
  subtitle: string
  onBack: () => void
  onEditSession?: () => void
  onExportSession?: (format: ExportFormat) => void
  onCloseSession?: () => void
  isExporting?: boolean
  isClosing?: boolean
  isClosed?: boolean
  isReadOnly?: boolean
}

export function SessionHeader({
  title,
  subtitle,
  onBack,
  onEditSession,
  onExportSession,
  onCloseSession,
  isExporting = false,
  isClosing = false,
  isClosed = false,
  isReadOnly = isClosed,
}: SessionHeaderProps) {
  const isEditable = !isClosed && Boolean(onEditSession)
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false)
  const exportMenuId = useId()
  const exportContainerRef = useRef<HTMLDivElement>(null)
  const exportTriggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isExportMenuOpen) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!exportContainerRef.current?.contains(event.target as Node)) {
        setIsExportMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return
      }
      setIsExportMenuOpen(false)
      exportTriggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isExportMenuOpen])

  function handleSelectFormat(format: ExportFormat) {
    setIsExportMenuOpen(false)
    onExportSession?.(format)
  }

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

      {onExportSession && (
        <div ref={exportContainerRef} className="relative shrink-0">
          <IconButton
            ref={exportTriggerRef}
            variant={isExportMenuOpen ? 'surface-accent' : 'surface'}
            size="md"
            ariaLabel={isExporting ? 'Exportando sesión' : 'Exportar sesión'}
            aria-expanded={isExportMenuOpen}
            aria-controls={isExportMenuOpen ? exportMenuId : undefined}
            aria-busy={isExporting}
            disabled={isExporting}
            onClick={() => setIsExportMenuOpen((previous) => !previous)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </IconButton>

          {isExportMenuOpen && (
            <div
              id={exportMenuId}
              role="menu"
              aria-label="Formato de exportación"
              className="absolute right-0 top-[calc(100%+0.5rem)] z-30 grid min-w-44 gap-1 rounded-2xl border border-line bg-surface p-2 shadow-2xl"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => handleSelectFormat('csv')}
                className="flex min-h-11 w-full cursor-pointer items-center rounded-xl px-3.5 text-left text-sm font-medium text-white transition-colors hover:bg-accent-soft hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
              >
                Exportar CSV
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => handleSelectFormat('xlsx')}
                className="flex min-h-11 w-full cursor-pointer items-center rounded-xl px-3.5 text-left text-sm font-medium text-white transition-colors hover:bg-accent-soft hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
              >
                Exportar Excel (.xlsx)
              </button>
            </div>
          )}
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
