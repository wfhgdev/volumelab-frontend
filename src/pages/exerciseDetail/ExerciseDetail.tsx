import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/components/atoms/backButton/BackButton'
import { Badge } from '@/components/atoms/badge/Badge'
import { Button } from '@/components/atoms/button/Button'
import { DeleteExerciseButton } from '@/components/atoms/DeleteExerciseButton/DeleteExerciseButton'
import { Modal } from '@/components/molecules/Modal/Modal'
import { ExerciseHeaderCard } from '@/components/organisms/exerciseHeaderCard/ExerciseHeaderCard'
import { MuscleBreakdownCard } from '@/components/organisms/muscleBreakdownCard/MuscleBreakdownCard'
import { PersonalHistoryCard } from '@/components/organisms/personalHistoryCard/PersonalHistoryCard'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useExerciseDetail } from '@/hooks/useExerciseDetail'
import { PATHS } from '@/routes/paths'
import { getSessionContext, getSessionPath } from '@/utils/sessionNavigation'
import { getExerciseTypeLabel, parseExerciseId } from '@/utils/exerciseDetail'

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
  const { search } = useLocation()
  const targetSessionId = getSessionContext(search)
  const exerciseId = parseExerciseId(id)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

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
    reload,
    rateExercise,
    deactivateExercise,
  } = useExerciseDetail(exerciseId)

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
    <Button
      type="button"
      disabled={!data.workout.state}
      onClick={() =>
        navigate(
          targetSessionId === undefined ? PATHS.ACTIVE_SESSION : getSessionPath(targetSessionId),
          { state: { exerciseId } },
        )
      }
    >
      Añadir a la sesión
    </Button>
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
          <ExerciseHeaderCard
            name={data.workout.name}
            averageRate={data.averageRate}
            userRate={data.userRate}
            canRate={data.canRate}
            isRatingSubmitting={isRatingSubmitting}
            ratingError={ratingError}
            onRate={rateExercise}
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
    </AppLayout>
  )
}
