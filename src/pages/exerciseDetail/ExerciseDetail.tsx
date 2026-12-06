import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/components/atoms/backButton/BackButton'
import { Badge } from '@/components/atoms/badge/Badge'
import { Button } from '@/components/atoms/button/Button'
import { LogoutButton } from '@/components/atoms/LogoutButton/LogoutButton'
import { ExerciseHeaderCard } from '@/components/organisms/exerciseHeaderCard/ExerciseHeaderCard'
import { ExerciseImagesCard } from '@/components/organisms/ExerciseImagesCard/ExerciseImagesCard'
import { MuscleBreakdownCard } from '@/components/organisms/muscleBreakdownCard/MuscleBreakdownCard'
import { PersonalHistoryCard } from '@/components/organisms/personalHistoryCard/PersonalHistoryCard'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useExerciseDetail } from '@/hooks/useExerciseDetail'
import { PATHS } from '@/routes/paths'
import type { WorkoutImageSlot } from '@/types/catalog'
import type { ExerciseDetailLocationState } from '@/types/exerciseDetail'
import { getExerciseTypeLabel, parseExerciseId } from '@/utils/exerciseDetail'
import { getSessionContext, getSessionPath } from '@/utils/sessionNavigation'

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

type ExerciseDetailProps = {
  onLogout: () => void
}

export function ExerciseDetail({ onLogout }: ExerciseDetailProps) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const targetSessionId = getSessionContext(location.search)
  const exerciseId = parseExerciseId(id)
  const locationState = location.state as ExerciseDetailLocationState | null
  const [imageUploadWarning, setImageUploadWarning] = useState<string | null>(
    () => locationState?.imageUploadWarning ?? null,
  )

  useEffect(() => {
    if (!locationState?.imageUploadWarning) {
      return
    }
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
  }, [location.pathname, location.search, locationState?.imageUploadWarning, navigate])

  const {
    data,
    isLoading,
    error,
    isNotFound,
    isRatingSubmitting,
    ratingError,
    uploadingSlot,
    deletingSlot,
    imageError,
    reload,
    rateExercise,
    uploadImage,
    removeImage,
  } = useExerciseDetail(exerciseId)

  if (exerciseId === null) {
    return <Navigate to={PATHS.CATALOG} replace />
  }

  async function handleUploadImage(slot: WorkoutImageSlot, file: File) {
    const uploaded = await uploadImage(slot, file)
    if (uploaded) {
      setImageUploadWarning(null)
    }
  }

  async function handleDeleteImage(slot: WorkoutImageSlot) {
    await removeImage(slot)
  }

  const header = (
    <header className="mb-6 flex items-center gap-3">
      <BackButton onClick={() => navigate(-1)} />
      {data && <Badge>{getExerciseTypeLabel(data.exerciseType)}</Badge>}
      <LogoutButton onClick={onLogout} className="ml-auto" />
    </header>
  )

  const footer = data ? (
    <Button
      type="button"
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
          {imageUploadWarning && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start justify-between gap-3 rounded-2xl border border-accent/40 bg-surface p-4 text-sm text-accent-light"
            >
              <p className="min-w-0 flex-1 leading-relaxed">{imageUploadWarning}</p>
              <button
                type="button"
                aria-label="Cerrar aviso"
                onClick={() => setImageUploadWarning(null)}
                className="shrink-0 cursor-pointer rounded-full px-2 py-1 text-xs font-semibold text-white transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
              >
                Cerrar
              </button>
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
            error={imageError}
            onUploadImage={handleUploadImage}
            onDeleteImage={handleDeleteImage}
          />
          <MuscleBreakdownCard muscles={data.muscles} />
          <PersonalHistoryCard
            personalBest={data.personalBest}
            exerciseType={data.exerciseType}
          />
        </>
      )}
    </AppLayout>
  )
}
