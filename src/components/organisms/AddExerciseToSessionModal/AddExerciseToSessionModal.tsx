import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { Modal } from '@/components/molecules/Modal/Modal'
import type { WorkoutSession } from '@/types/training'
import { formatSessionDateEs } from '@/utils/activeSession'

const DEFAULT_SESSION_TITLE = 'Sesión de entrenamiento'

type AddExerciseToSessionModalProps = {
  open: boolean
  sessions: ReadonlyArray<WorkoutSession>
  isLoading: boolean
  sessionsError: string | null
  addError: string | null
  addingSessionId: number | null
  onClose: () => void
  onRetry: () => void
  onSelectSession: (sessionId: number) => void
}

function getSessionTitle(session: WorkoutSession): string {
  const title = session.title?.trim()
  return title && title.length > 0 ? title : DEFAULT_SESSION_TITLE
}

export function AddExerciseToSessionModal({
  open,
  sessions,
  isLoading,
  sessionsError,
  addError,
  addingSessionId,
  onClose,
  onRetry,
  onSelectSession,
}: AddExerciseToSessionModalProps) {
  const isAdding = addingSessionId !== null

  function handleRequestClose() {
    if (!isAdding) {
      onClose()
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleRequestClose}
      titleId="add-exercise-to-session-modal-title"
      placement="center"
      disableClose={isAdding}
    >
      <div className="flex items-center justify-between gap-3 border-b border-divider px-5 pb-3 pt-4">
        <div className="min-w-0">
          <h2
            id="add-exercise-to-session-modal-title"
            className="truncate text-lg font-bold text-white"
          >
            Añadir a una sesión
          </h2>
          <p className="mt-1 text-xs text-muted">Solo se muestran tus sesiones abiertas privadas.</p>
        </div>
        <IconButton
          variant="surface"
          size="sm"
          ariaLabel="Cerrar modal"
          disabled={isAdding}
          onClick={handleRequestClose}
          className="shrink-0 border border-line bg-surface-2 hover:bg-line"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-[18px] w-[18px]"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </IconButton>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {isLoading && (
          <div className="flex flex-col gap-3" aria-busy="true">
            <span className="sr-only">Cargando sesiones abiertas…</span>
            <div className="h-16 animate-pulse rounded-2xl bg-surface-2" />
            <div className="h-16 animate-pulse rounded-2xl bg-surface-2" />
            <div className="h-16 animate-pulse rounded-2xl bg-surface-2" />
          </div>
        )}

        {!isLoading && sessionsError && (
          <div role="alert" className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-danger">{sessionsError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
            >
              Reintentar
            </button>
          </div>
        )}

        {!isLoading && !sessionsError && sessions.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <p className="text-sm font-medium text-white">No tienes sesiones abiertas privadas.</p>
            <p className="text-xs text-muted">
              Crea una sesión desde la página de Sesiones y vuelve a intentarlo.
            </p>
          </div>
        )}

        {!isLoading && !sessionsError && sessions.length > 0 && (
          <>
            {addError && (
              <p role="alert" className="mb-3 rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
                {addError}
              </p>
            )}

            <ul className="flex flex-col gap-2">
              {sessions.map((session) => {
                const isCurrent = addingSessionId === session.id
                return (
                  <li key={session.id}>
                    <button
                      type="button"
                      disabled={isAdding}
                      onClick={() => onSelectSession(session.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-left transition-colors hover:border-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">
                          {getSessionTitle(session)}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {formatSessionDateEs(session.session_date)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-accent-light">
                        {isCurrent ? 'Añadiendo…' : 'Añadir'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </Modal>
  )
}
