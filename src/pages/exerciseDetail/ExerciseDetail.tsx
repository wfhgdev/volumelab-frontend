import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/components/atoms/backButton/BackButton'
import { Badge } from '@/components/atoms/badge/Badge'
import { Button } from '@/components/atoms/button/Button'
import { LogoutButton } from '@/components/atoms/LogoutButton/LogoutButton'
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

type ExerciseDetailProps = {
  onLogout: () => void
}

export function ExerciseDetail({ onLogout }: ExerciseDetailProps) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { search } = useLocation()
  const targetSessionId = getSessionContext(search)
  const exerciseId = parseExerciseId(id)

  const {
    data,
    isLoading,
    error,
    isNotFound,
    isRatingSubmitting,
    ratingError,
    reload,
    rateExercise,
  } = useExerciseDetail(exerciseId)

  if (exerciseId === null) {
    return <Navigate to={PATHS.CATALOG} replace />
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
      onClick={() => navigate(targetSessionId === undefined ? PATHS.ACTIVE_SESSION : getSessionPath(targetSessionId), { state: { exerciseId } })}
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
    </AppLayout>
  )
}
