import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/atoms/Button/Button'
import { Card } from '@/components/atoms/Card/Card'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/molecules/SegmentedControl/SegmentedControl'
import { SessionHeader } from '@/components/molecules/SessionHeader/SessionHeader'
import { TextAreaField } from '@/components/molecules/TextAreaField/TextAreaField'
import { AddExerciseModal } from '@/components/organisms/AddExerciseModal/AddExerciseModal'
import { EditSessionModal } from '@/components/organisms/EditSessionModal/EditSessionModal'
import { ExerciseSetsCard } from '@/components/organisms/ExerciseSetsCard/ExerciseSetsCard'
import { AppLayout } from '@/components/templates/AppLayout/AppLayout'
import { useActiveSession } from '@/hooks/useActiveSession'
import { PATHS } from '@/routes/paths'
import { exportWorkoutSession } from '@/services/workoutSessionService'
import type { ActiveSessionLocationState, SessionVisibility } from '@/types/activeSession'
import type { ExerciseCatalogItem } from '@/types/catalog'
import type { ExportFormat } from '@/types/training'
import { formatSessionDateEs } from '@/utils/activeSession'
import { buildSessionExportFilename, downloadBlob } from '@/utils/sessionExport'
import { getSessionPath, parseSessionId, sessionEntryState } from '@/utils/sessionNavigation'

const STATUS_NOTICE_DURATION_MS = 3500

const VISIBILITY_OPTIONS: ReadonlyArray<SegmentedOption<SessionVisibility>> = [
  { id: 'private', label: 'Privada' },
  { id: 'public', label: 'Pública' },
]

function ActiveSessionSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-[14px]">
      <span className="sr-only">Cargando sesión activa…</span>
      <div className="h-12 animate-pulse rounded-3xl bg-surface" />
      <div className="h-48 animate-pulse rounded-[20px] bg-surface" />
      <div className="h-44 animate-pulse rounded-[20px] bg-surface" />
    </div>
  )
}

export function ActiveSession() {
  const location = useLocation()
  const navigate = useNavigate()
  const { sessionId } = useParams<{ sessionId: string }>()
  const locationState = location.state as ActiveSessionLocationState | null
  const fromApp = locationState?.fromApp === true
  const requestedSessionId = sessionId === undefined ? locationState?.sessionId : parseSessionId(sessionId) ?? 0

  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false)
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false)
  const [isEditSessionOpen, setIsEditSessionOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)
  const closeDialogRef = useRef<HTMLDialogElement>(null)
  const cardRefs = useRef<Record<number, HTMLElement | null>>({})
  const noticeTimerRef = useRef<number | null>(null)

  const handleConsumeLocationState = useCallback((resolvedSessionId: number) => {
    const destination = requestedSessionId === undefined ? location.pathname : getSessionPath(resolvedSessionId)
    navigate(destination, { replace: true, state: fromApp ? sessionEntryState : null })
  }, [fromApp, location.pathname, navigate, requestedSessionId])

  function handleBack() {
    if (fromApp) {
      navigate(-1)
      return
    }
    navigate(PATHS.HOME, { replace: true })
  }

  const {
    session,
    isReadOnly,
    canEditObservation,
    observationDraft,
    subtitleInfo,
    groups,
    isLoading,
    error,
    isNotFound,
    scrollTargetExerciseId,
    clearScrollTarget,
    isStartingSession,
    startSessionError,
    visibilityError,
    isUpdatingVisibility,
    isClosingSession,
    closeSessionError,
    isSavingAll,
    saveAllError,
    hasUnsavedChanges,
    reload,
    startSession,
    toggleVisibility,
    addExercise,
    applySessionMetadata,
    updateObservationDraft,
    updateSetField,
    toggleSetComplete,
    saveAllSets,
    addDraftSet,
    deleteLastSet,
    closeSession,
  } = useActiveSession({
    initialSessionId: requestedSessionId,
    initialExerciseId: locationState?.exerciseId,
    onConsumeLocationState: handleConsumeLocationState,
  })

  useEffect(() => {
    if (scrollTargetExerciseId === null) {
      return
    }
    const targetElement = cardRefs.current[scrollTargetExerciseId]
    targetElement?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    clearScrollTarget()
  }, [clearScrollTarget, groups.length, scrollTargetExerciseId])

  useEffect(() => {
    const dialog = closeDialogRef.current
    if (!dialog) {
      return
    }
    if (isCloseDialogOpen && !dialog.open) {
      dialog.showModal()
    }
    if (!isCloseDialogOpen && dialog.open) {
      dialog.close()
    }
  }, [isCloseDialogOpen])

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  function showStatusNotice(message: string) {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current)
    }
    setStatusNotice(message)
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null)
      noticeTimerRef.current = null
    }, STATUS_NOTICE_DURATION_MS)
  }

  function handleSelectExerciseFromModal(exercise: ExerciseCatalogItem) {
    const result = addExercise(exercise)
    setIsAddExerciseOpen(false)
    if (result === 'duplicate') {
      showStatusNotice('Ese ejercicio ya está en la sesión')
    }
  }

  async function handleConfirmCloseSession() {
    const closed = await closeSession()
    if (closed) {
      setIsCloseDialogOpen(false)
      navigate(PATHS.HOME, { replace: true })
    }
  }

  async function handleSaveAllSets() {
    const notice = await saveAllSets()
    if (notice) {
      showStatusNotice(notice)
    }
  }

  async function handleExportSession(format: ExportFormat) {
    if (!session || isExporting) {
      return
    }
    setIsExporting(true)
    setExportError(null)
    try {
      const blob = await exportWorkoutSession(session.id, format)
      downloadBlob(blob, buildSessionExportFilename(session, format))
      showStatusNotice(
        format === 'csv'
          ? 'Sesión exportada en formato CSV.'
          : 'Sesión exportada en formato Excel.',
      )
    } catch (exportFailure) {
      setExportError(
        exportFailure instanceof Error
          ? exportFailure.message
          : 'No se pudo exportar la sesión de entrenamiento.',
      )
    } finally {
      setIsExporting(false)
    }
  }

  const isClosed = session?.status === 'CERRADO'
  const subtitle = session
    ? subtitleInfo
      ? `Sem ${subtitleInfo.weekOrder} · ${subtitleInfo.mesocycleName}`
      : formatSessionDateEs(session.session_date)
    : ''

  const header = session ? (
    <SessionHeader
      title={session.title?.trim() || 'Sesión de entrenamiento'}
      subtitle={subtitle}
      onBack={handleBack}
      onEditSession={!isReadOnly ? () => setIsEditSessionOpen(true) : undefined}
      onExportSession={(format) => void handleExportSession(format)}
      onCloseSession={() => setIsCloseDialogOpen(true)}
      isExporting={isExporting}
      isClosing={isClosingSession}
      isClosed={isClosed}
      isReadOnly={isReadOnly}
    />
  ) : (
    <header className="flex items-center gap-3">
      <IconButton variant="surface" size="md" ariaLabel="Volver" onClick={handleBack}>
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
      <h1 className="text-[19px] font-semibold text-white">{requestedSessionId === undefined ? 'Sesión activa' : 'Detalle de sesión'}</h1>
    </header>
  )

  const showFooter =
    !isLoading && !isNotFound && !error && Boolean(session) && (!isReadOnly || canEditObservation)
  const footer = showFooter ? (
    <div className="flex items-center gap-3">
      {!isReadOnly && (
        <Button
          type="button"
          size="cta"
          fullWidth={false}
          className="min-w-0 flex-1"
          onClick={() => setIsAddExerciseOpen(true)}
        >
          + Añadir ejercicio
        </Button>
      )}
      <Button
        type="button"
        variant={isReadOnly ? 'primary' : 'outline'}
        size="cta"
        fullWidth={isReadOnly}
        disabled={!hasUnsavedChanges || isSavingAll}
        aria-busy={isSavingAll}
        className={isReadOnly ? '' : 'shrink-0 px-6'}
        onClick={() => void handleSaveAllSets()}
      >
        {isSavingAll ? 'Guardando…' : 'Guardar'}
      </Button>
    </div>
  ) : undefined

  return (
    <AppLayout
      header={header}
      footer={footer}
      mainClassName={`gap-[14px] pt-[14px] ${footer ? '' : 'pb-6'}`.trim()}
    >
      {isLoading && <ActiveSessionSkeleton />}

      {!isLoading && isNotFound && (
        <Card className="p-6 text-center">
          <h2 className="text-xl font-bold text-white">Sesión no encontrada</h2>
          <p className="mt-2 text-sm text-muted">
            La sesión solicitada no existe o no tienes permiso para consultarla.
          </p>
          <Button type="button" onClick={handleBack} className="mt-6">
            Volver
          </Button>
        </Card>
      )}

      {!isLoading && !isNotFound && error && (
        <Card className="border-danger/40 p-6 text-center">
          <div role="alert">
            <h2 className="text-xl font-bold text-white">Error al cargar la sesión</h2>
            <p className="mt-2 text-sm text-danger">{error}</p>
          </div>
          <Button type="button" onClick={reload} className="mt-6">
            Reintentar
          </Button>
        </Card>
      )}

      {!isLoading && !isNotFound && !error && !session && (
        <Card className="p-6 text-center">
          <h2 className="text-lg font-bold text-white">No tienes ninguna sesión abierta</h2>
          <p className="mt-2 text-sm text-muted">
            Inicia una nueva sesión para registrar tus ejercicios y series de hoy.
          </p>
          {startSessionError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {startSessionError}
            </p>
          )}
          <Button
            type="button"
            disabled={isStartingSession}
            onClick={() => void startSession()}
            className="mt-6"
          >
            {isStartingSession ? 'Iniciando…' : 'Empezar sesión'}
          </Button>
        </Card>
      )}

      {!isLoading && !isNotFound && !error && session && (
        <>
          <SegmentedControl
            options={VISIBILITY_OPTIONS}
            activeId={session.public ? 'public' : 'private'}
            onChange={(nextId) => void toggleVisibility(nextId === 'public')}
            ariaLabel="Visibilidad de la sesión"
            disabled={isReadOnly || isUpdatingVisibility}
          />

          {isReadOnly && (
            <p className="rounded-xl border border-divider bg-surface px-4 py-2.5 text-center text-xs font-medium text-muted">
              {isClosed && canEditObservation
                ? 'Sesión cerrada · Series en solo lectura (puedes editar los comentarios)'
                : isClosed
                  ? 'Sesión cerrada · Solo lectura'
                  : 'Sesión pública · Solo lectura'}
            </p>
          )}

          {visibilityError && (
            <p role="alert" className="text-xs text-danger">
              {visibilityError}
            </p>
          )}

          {closeSessionError && (
            <p role="alert" className="text-xs text-danger">
              {closeSessionError}
            </p>
          )}

          {saveAllError && (
            <p role="alert" className="text-xs text-danger">
              {saveAllError}
            </p>
          )}

          {exportError && (
            <p role="alert" className="text-xs text-danger">
              {exportError}
            </p>
          )}

          <div role="status" aria-live="polite" className="sr-only">
            {statusNotice ?? ''}
          </div>

          {statusNotice && (
            <p
              aria-hidden="true"
              className="rounded-xl bg-surface-2 px-4 py-2.5 text-center text-xs font-medium text-accent-light"
            >
              {statusNotice}
            </p>
          )}

          {groups.length === 0 ? (
            <Card className="p-6 text-center">
              <h2 className="text-base font-semibold text-white">
                {isReadOnly ? 'Esta sesión no contiene ejercicios' : 'Aún no has añadido ejercicios'}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {isReadOnly
                  ? 'No hay series registradas en esta sesión.'
                  : 'Pulsa «+ Añadir ejercicio» para elegir ejercicios y empezar a registrar series.'}
              </p>
            </Card>
          ) : (
            <div className="flex flex-col gap-[14px]">
              {groups.map((group) => (
                <ExerciseSetsCard
                  key={group.exerciseId}
                  group={group}
                  isSessionClosed={isReadOnly}
                  onChangeField={updateSetField}
                  onToggleComplete={(exerciseId, localKey) =>
                    void toggleSetComplete(exerciseId, localKey)
                  }
                  onAddSet={addDraftSet}
                  onDeleteLastSet={(exerciseId) => void deleteLastSet(exerciseId)}
                  cardRef={(element) => {
                    cardRefs.current[group.exerciseId] = element
                  }}
                />
              ))}
            </div>
          )}

          {canEditObservation ? (
            <Card className="p-4">
              <TextAreaField
                id="session-observation"
                label="Comentarios de la sesión"
                placeholder="Añade sensaciones, técnica o comentarios sobre la sesión…"
                rows={3}
                value={observationDraft}
                disabled={isSavingAll}
                onChange={(event) => updateObservationDraft(event.target.value)}
              />
            </Card>
          ) : (
            session.observation?.trim() && (
              <Card className="p-4">
                <h2 className="text-sm font-medium text-muted">Comentarios de la sesión</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white">
                  {session.observation}
                </p>
              </Card>
            )
          )}
        </>
      )}

      <AddExerciseModal
        open={isAddExerciseOpen}
        onClose={() => setIsAddExerciseOpen(false)}
        onSelectExercise={handleSelectExerciseFromModal}
      />

      <EditSessionModal
        open={isEditSessionOpen}
        session={session}
        onClose={() => setIsEditSessionOpen(false)}
        onSaved={applySessionMetadata}
      />

      <dialog
        ref={closeDialogRef}
        onClose={() => setIsCloseDialogOpen(false)}
        onClick={(event) => {
          if (event.target === closeDialogRef.current) {
            setIsCloseDialogOpen(false)
          }
        }}
        className="w-[min(92vw,400px)] rounded-2xl border border-line bg-surface p-6 text-white shadow-2xl"
        aria-labelledby="close-session-dialog-title"
      >
        <h2 id="close-session-dialog-title" className="text-lg font-bold text-white">
          ¿Cerrar la sesión?
        </h2>
        <p className="mt-2 text-sm text-muted">
          Las filas sin completar no se guardarán y ya no podrás editar las series.
        </p>
        {closeSessionError && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {closeSessionError}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={isClosingSession}
            onClick={() => setIsCloseDialogOpen(false)}
            className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isClosingSession}
            onClick={() => void handleConfirmCloseSession()}
            className="cursor-pointer rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:opacity-60"
          >
            {isClosingSession ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
        </div>
      </dialog>
    </AppLayout>
  )
}
