import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/components/atoms/backButton/BackButton'
import { Badge } from '@/components/atoms/badge/Badge'
import { Button } from '@/components/atoms/button/Button'
import { LogoutButton } from '@/components/atoms/LogoutButton/LogoutButton'
import { AddExerciseToSessionModal } from '@/components/organisms/AddExerciseToSessionModal/AddExerciseToSessionModal'
import { ExerciseHeaderCard } from '@/components/organisms/exerciseHeaderCard/ExerciseHeaderCard'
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
import type { WorkoutSession } from '@/types/training'
import { getExerciseTypeLabel, parseExerciseId } from '@/utils/exerciseDetail'
import { sortSessionsByDateDesc } from '@/utils/sessionList'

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
  const exerciseId = parseExerciseId(id)
  const [isSessionPickerOpen, setIsSessionPickerOpen] = useState(false)
  const [openSessions, setOpenSessions] = useState<WorkoutSession[]>([])
  const [isLoadingSessions, setIsLoadingSessions] = useState(false)
  const [sessionsLoadError, setSessionsLoadError] = useState<string | null>(null)
  const [sessionsReloadKey, setSessionsReloadKey] = useState(0)
  const [addingSessionId, setAddingSessionId] = useState<number | null>(null)
  const [addToSessionError, setAddToSessionError] = useState<string | null>(null)
  const [addToSessionNotice, setAddToSessionNotice] = useState<string | null>(null)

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

  function handleOpenSessionPicker() {
    setAddToSessionError(null)
    setAddToSessionNotice(null)
    setIsSessionPickerOpen(true)
  }

  async function handleSelectSession(sessionId: number) {
    if (!data || addingSessionId !== null) {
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

  const header = (
    <header className="mb-6 flex items-center gap-3">
      <BackButton onClick={() => navigate(-1)} />
      {data && <Badge>{getExerciseTypeLabel(data.exerciseType)}</Badge>}
      <LogoutButton onClick={onLogout} className="ml-auto" />
    </header>
  )

  const footer = data ? (
    <div className="space-y-2">
      {addToSessionNotice && (
        <p role="status" className="text-center text-sm font-medium text-accent-light">
          {addToSessionNotice}
        </p>
      )}
      <Button type="button" onClick={handleOpenSessionPicker}>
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
