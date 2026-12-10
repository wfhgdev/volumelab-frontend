import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/components/atoms/BackButton/BackButton'
import { Badge } from '@/components/atoms/Badge/Badge'
import { Button } from '@/components/atoms/Button/Button'
import { DeleteExerciseButton } from '@/components/atoms/DeleteExerciseButton/DeleteExerciseButton'
import { Modal } from '@/components/molecules/Modal/Modal'
import { AddExerciseToSessionModal } from '@/components/organisms/AddExerciseToSessionModal/AddExerciseToSessionModal'
import { ExerciseHeaderCard } from '@/components/organisms/exerciseHeaderCard/ExerciseHeaderCard'
import { ExerciseImagesCard } from '@/components/organisms/ExerciseImagesCard/ExerciseImagesCard'
import { MuscleBreakdownCard } from '@/components/organisms/muscleBreakdownCard/MuscleBreakdownCard'
import { PersonalHistoryCard } from '@/components/organisms/personalHistoryCard/PersonalHistoryCard'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useExerciseDetail } from '@/hooks/useExerciseDetail'
import { PATHS } from '@/routes/paths'
import { getCurrentUser } from '@/services/authService'
import {
  addExerciseToActiveSession,
  listOwnWorkoutSessions,
} from '@/services/workoutSessionService'
import type { WorkoutImageSlot } from '@/types/catalog'
import type { WorkoutImageSelection } from '@/types/createExercise'
import type { ExerciseDetailLocationState } from '@/types/exerciseDetail'
import type { WorkoutSession } from '@/types/training'
import { getExerciseTypeLabel, parseExerciseId } from '@/utils/exerciseDetail'
import { sortSessionsByDateDesc } from '@/utils/sessionList'
import {
  getWorkoutImageSlotLabel,
  hasPendingWorkoutImages,
  removePendingWorkoutImageSlot,
} from '@/utils/workoutImages'

function ExerciseDetailSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">Cargando ficha del ejercicio…</span>
      <div className="h-44 animate-pulse rounded-2xl border border-divider bg-surface p-5" />
      <div className="h-48 animate-pulse rounded-2xl border border-divider bg-surface p-5" />
      <div className="h-28 animate-pulse rounded-2xl border border-divider bg-surface p-5" />
    </div>
  )
}

export function ExerciseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const exerciseId = parseExerciseId(id)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const locationState = location.state as ExerciseDetailLocationState | null
  const [imageUploadWarning, setImageUploadWarning] = useState<string | null>(
    () => locationState?.imageUploadWarning ?? null,
  )
  const [pendingImages, setPendingImages] = useState<WorkoutImageSelection | null>(
    () => locationState?.pendingImages ?? null,
  )
  const [pendingDeleteSlot, setPendingDeleteSlot] = useState<WorkoutImageSlot | null>(null)
  const [isSessionPickerOpen, setIsSessionPickerOpen] = useState(false)
  const [openSessions, setOpenSessions] = useState<WorkoutSession[]>([])
  const [isLoadingSessions, setIsLoadingSessions] = useState(false)
  const [sessionsLoadError, setSessionsLoadError] = useState<string | null>(null)
  const [sessionsReloadKey, setSessionsReloadKey] = useState(0)
  const [addingSessionId, setAddingSessionId] = useState<number | null>(null)
  const [addToSessionError, setAddToSessionError] = useState<string | null>(null)
  const [addToSessionNotice, setAddToSessionNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!locationState?.imageUploadWarning && !locationState?.pendingImages) {
      return
    }
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
  }, [
    location.pathname,
    location.search,
    locationState?.imageUploadWarning,
    locationState?.pendingImages,
    navigate,
  ])

  const {
    data,
    isLoading,
    error,
    isNotFound,
    isRatingSubmitting,
    ratingError,
    isDeleting,
    deleteError,
    clearDeleteError,
    uploadingSlot,
    deletingSlot,
    isRetryingImages,
    imageError,
    clearImageError,
    reload,
    rateExercise,
    deactivateExercise,
    uploadImage,
    retryPendingImages,
    removeImage,
  } = useExerciseDetail(exerciseId)

  useEffect(() => {
    if (!isSessionPickerOpen) {
      return
    }

    const controller = new AbortController()

    async function loadOpenSessions() {
      setIsLoadingSessions(true)
      setSessionsLoadError(null)
      try {
        const user = await getCurrentUser(controller.signal)
        if (controller.signal.aborted) {
          return
        }
        const sessions = await listOwnWorkoutSessions(user.id, { signal: controller.signal })
        if (controller.signal.aborted) {
          return
        }
        setOpenSessions(
          sortSessionsByDateDesc(
            sessions.filter((session) => session.status === 'ABIERTO' && !session.public),
          ),
        )
      } catch (err) {
        if (controller.signal.aborted) {
          return
        }
        setSessionsLoadError(
          err instanceof Error ? err.message : 'No se pudieron cargar tus sesiones abiertas.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingSessions(false)
        }
      }
    }

    void loadOpenSessions()

    return () => {
      controller.abort()
    }
  }, [isSessionPickerOpen, sessionsReloadKey])

  useEffect(() => {
    if (!addToSessionNotice) {
      return
    }
    const timer = window.setTimeout(() => setAddToSessionNotice(null), 3500)
    return () => window.clearTimeout(timer)
  }, [addToSessionNotice])

  if (exerciseId === null) {
    return <Navigate to={PATHS.CATALOG} replace />
  }

  function handleOpenDeleteModal() {
    clearDeleteError()
    setIsDeleteModalOpen(true)
  }

  function handleCloseDeleteModal() {
    if (isDeleting) {
      return
    }
    clearDeleteError()
    setIsDeleteModalOpen(false)
  }

  async function handleConfirmDeactivate() {
    const deactivated = await deactivateExercise()
    if (deactivated) {
      setIsDeleteModalOpen(false)
      navigate(PATHS.CATALOG, { replace: true })
    }
  }

  async function handleUploadImage(slot: WorkoutImageSlot, file: File) {
    const uploaded = await uploadImage(slot, file)
    if (!uploaded) {
      return
    }
    const remainingPending = removePendingWorkoutImageSlot(pendingImages, slot)
    setPendingImages(remainingPending)
    if (!remainingPending) {
      setImageUploadWarning(null)
    }
  }

  async function handleRetryPendingImages() {
    if (!pendingImages) {
      return
    }
    const uploaded = await retryPendingImages(pendingImages)
    if (uploaded) {
      setPendingImages(null)
      setImageUploadWarning(null)
    }
  }

  function handleDismissImageWarning() {
    if (isRetryingImages) {
      return
    }
    setImageUploadWarning(null)
    setPendingImages(null)
  }

  function handleRequestDeleteImage(slot: WorkoutImageSlot) {
    clearImageError()
    setPendingDeleteSlot(slot)
  }

  function handleCloseDeleteImageModal() {
    if (deletingSlot !== null) {
      return
    }
    clearImageError()
    setPendingDeleteSlot(null)
  }

  async function handleConfirmDeleteImage() {
    if (pendingDeleteSlot === null) {
      return
    }
    const deleted = await removeImage(pendingDeleteSlot)
    if (deleted) {
      setPendingDeleteSlot(null)
    }
  }

  function handleOpenSessionPicker() {
    if (!data?.workout.state) {
      return
    }
    setAddToSessionError(null)
    setAddToSessionNotice(null)
    setIsSessionPickerOpen(true)
  }

  async function handleSelectSession(sessionId: number) {
    if (!data?.workout.state || addingSessionId !== null) {
      return
    }

    setAddingSessionId(sessionId)
    setAddToSessionError(null)
    try {
      await addExerciseToActiveSession(exerciseId, data.exerciseType, sessionId)
      setIsSessionPickerOpen(false)
      setAddToSessionNotice('Ejercicio añadido a la sesión.')
    } catch (err) {
      setAddToSessionError(
        err instanceof Error ? err.message : 'No se pudo añadir el ejercicio a la sesión.',
      )
    } finally {
      setAddingSessionId(null)
    }
  }

  const canRetryPendingUpload = Boolean(
    data?.canManageImages && hasPendingWorkoutImages(pendingImages),
  )
  const pendingDeleteLabel =
    pendingDeleteSlot !== null ? getWorkoutImageSlotLabel(pendingDeleteSlot).toLowerCase() : ''

  const header = (
    <header className="mb-6 flex items-center gap-3">
      <BackButton onClick={() => navigate(-1)} />
      {data && <Badge>{getExerciseTypeLabel(data.exerciseType)}</Badge>}
      {data?.canDelete && (
        <DeleteExerciseButton onClick={handleOpenDeleteModal} className="ml-auto" />
      )}
    </header>
  )

  const footer = data ? (
    <div className="space-y-2">
      {addToSessionNotice && (
        <p role="status" className="text-center text-sm font-medium text-accent-light">
          {addToSessionNotice}
        </p>
      )}
      <Button
        type="button"
        disabled={!data.workout.state}
        onClick={handleOpenSessionPicker}
      >
        Añadir a la sesión
      </Button>
    </div>
  ) : undefined

  return (
    <AppLayout header={header} footer={footer} mainClassName="gap-4 pb-6">
      {isLoading && <ExerciseDetailSkeleton />}

      {!isLoading && isNotFound && (
        <section className="rounded-2xl border border-divider bg-surface p-6 text-center">
          <h1 className="text-xl font-bold text-white">Ejercicio no encontrado</h1>
          <p className="mt-2 text-sm text-muted">
            El ejercicio que buscas no existe o no tienes permiso para consultarlo.
          </p>
          <Button
            type="button"
            onClick={() => navigate(PATHS.CATALOG)}
            className="mt-6"
          >
            Volver al catálogo
          </Button>
        </section>
      )}

      {!isLoading && !isNotFound && error && (
        <section
          role="alert"
          className="rounded-2xl border border-danger/40 bg-surface p-6 text-center"
        >
          <h1 className="text-xl font-bold text-white">Error al cargar el ejercicio</h1>
          <p className="mt-2 text-sm text-danger">{error}</p>
          <Button type="button" onClick={reload} className="mt-6">
            Reintentar
          </Button>
        </section>
      )}

      {!isLoading && !isNotFound && !error && data && (
        <>
          {!data.workout.state && (
            <p className="rounded-xl border border-divider bg-surface px-4 py-2.5 text-center text-xs font-medium text-muted">
              Este ejercicio está desactivado
            </p>
          )}
          {imageUploadWarning && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-3 rounded-2xl border border-accent/40 bg-surface p-4 text-sm text-accent-light"
            >
              <p className="leading-relaxed">{imageUploadWarning}</p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {canRetryPendingUpload && (
                  <button
                    type="button"
                    disabled={isRetryingImages || uploadingSlot !== null || deletingSlot !== null}
                    onClick={() => void handleRetryPendingImages()}
                    className="cursor-pointer rounded-full bg-accent px-4 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isRetryingImages ? 'Reintentando…' : 'Reintentar subir'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isRetryingImages}
                  onClick={handleDismissImageWarning}
                  className="cursor-pointer rounded-full border border-line px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}

          <ExerciseHeaderCard
            name={data.workout.name}
            averageRate={data.averageRate}
            userRate={data.userRate}
            canRate={data.canRate}
            isRatingSubmitting={isRatingSubmitting}
            ratingError={ratingError}
            onRate={rateExercise}
          />
          <ExerciseImagesCard
            exerciseName={data.workout.name}
            imageStartUrl={data.workout.image_start_url}
            imageEndUrl={data.workout.image_end_url}
            canManage={data.canManageImages}
            uploadingSlot={uploadingSlot}
            deletingSlot={deletingSlot}
            isRetrying={isRetryingImages}
            error={pendingDeleteSlot === null ? imageError : null}
            onUploadImage={handleUploadImage}
            onRequestDeleteImage={handleRequestDeleteImage}
          />
          <MuscleBreakdownCard muscles={data.muscles} />
          <PersonalHistoryCard
            personalBest={data.personalBest}
            exerciseType={data.exerciseType}
          />
        </>
      )}

      <Modal
        open={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        titleId="deactivate-exercise-title"
        placement="center"
        disableClose={isDeleting}
      >
        <div className="overflow-y-auto p-6">
          <h2 id="deactivate-exercise-title" className="text-lg font-bold text-white">
            Desactivar ejercicio
          </h2>
          <p className="mt-2 text-sm text-muted">
            El ejercicio dejará de aparecer en el catálogo y no podrás añadirlo a nuevas sesiones. Tu historial y las series ya registradas se conservan.
          </p>
          {deleteError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {deleteError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleCloseDeleteModal}
              className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => void handleConfirmDeactivate()}
              className="cursor-pointer rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? 'Desactivando…' : 'Desactivar'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={pendingDeleteSlot !== null}
        onClose={handleCloseDeleteImageModal}
        titleId="delete-workout-image-title"
        placement="center"
        disableClose={deletingSlot !== null}
      >
        <div className="overflow-y-auto p-6">
          <h2 id="delete-workout-image-title" className="text-lg font-bold text-white">
            ¿Seguro que quieres eliminar esta imagen?
          </h2>
          <p className="mt-2 text-sm text-muted">
            Se eliminará la imagen de {pendingDeleteLabel} de este ejercicio. Podrás subir una nueva más adelante si lo necesitas.
          </p>
          {imageError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {imageError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={deletingSlot !== null}
              onClick={handleCloseDeleteImageModal}
              className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={deletingSlot !== null}
              onClick={() => void handleConfirmDeleteImage()}
              className="cursor-pointer rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletingSlot !== null ? 'Eliminando…' : 'Eliminar'}
            </button>
          </div>
        </div>
      </Modal>
      <AddExerciseToSessionModal
        open={isSessionPickerOpen}
        sessions={openSessions}
        isLoading={isLoadingSessions}
        sessionsError={sessionsLoadError}
        addError={addToSessionError}
        addingSessionId={addingSessionId}
        onClose={() => setIsSessionPickerOpen(false)}
        onRetry={() => setSessionsReloadKey((previous) => previous + 1)}
        onSelectSession={(sessionId) => void handleSelectSession(sessionId)}
      />
    </AppLayout>
  )
}
