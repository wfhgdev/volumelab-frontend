import { useCallback, useEffect, useState } from 'react'
import { getCurrentUser } from '@/services/authService'
import { listMuscleGroups } from '@/services/muscleGroupService'
import { listMuscleWorkouts } from '@/services/muscleWorkoutService'
import { getErrorStatus, isRequestCanceled } from '@/services/serviceHelper'
import {
  getOptionalUserWorkoutRate,
  getWorkoutScore,
  upsertWorkoutRate,
} from '@/services/workoutRateService'
import { deleteWorkout, getWorkout } from '@/services/workoutService'
import { listOwnSessionIds } from '@/services/workoutSessionService'
import { listWorkoutSets } from '@/services/workoutSetService'
import type { ExerciseDetailData } from '@/types/exerciseDetail'
import {
  calculatePersonalBest,
  canDeleteExercise,
  mapMuscleBreakdown,
} from '@/utils/exerciseDetail'

const LIST_LIMIT = 500

type ResolvedDetailState = {
  key: string
  data: ExerciseDetailData | null
  error: string | null
  isNotFound: boolean
}

export function useExerciseDetail(exerciseId: number | null) {
  const [reloadToken, setReloadToken] = useState(0)
  const [resolved, setResolved] = useState<ResolvedDetailState | null>(null)
  const [isRatingSubmitting, setIsRatingSubmitting] = useState(false)
  const [ratingError, setRatingError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const requestKey = exerciseId === null ? null : `${exerciseId}:${reloadToken}`

  const reload = useCallback(() => {
    setRatingError(null)
    setDeleteError(null)
    setReloadToken((prev) => prev + 1)
  }, [])

  const clearDeleteError = useCallback(() => {
    setDeleteError(null)
  }, [])

  useEffect(() => {
    if (exerciseId === null || requestKey === null) {
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    const targetExerciseId = exerciseId
    const currentKey = requestKey

    async function loadExerciseDetail() {
      try {
        const userContextPromise = getCurrentUser({ signal }).then(async (user) => {
          const [userRateRecord, ownSessionIds] = await Promise.all([
            getOptionalUserWorkoutRate(targetExerciseId, user.id, { signal }),
            listOwnSessionIds(user.id, { signal }),
          ])
          return {
            user,
            userRate: userRateRecord?.rate ?? 0,
            ownSessionIds,
          }
        })

        const [workout, muscleAssociations, muscleGroups, score, sets, userContext] =
          await Promise.all([
            getWorkout(targetExerciseId, { signal }),
            listMuscleWorkouts({ workout_id: targetExerciseId, limit: LIST_LIMIT }, { signal }),
            listMuscleGroups({ limit: LIST_LIMIT }, { signal }),
            getWorkoutScore(targetExerciseId, { signal }),
            listWorkoutSets({ exercise_id: targetExerciseId, limit: LIST_LIMIT }, { signal }),
            userContextPromise,
          ])

        if (signal.aborted) {
          return
        }

        const muscles = mapMuscleBreakdown(muscleAssociations, muscleGroups)
        const personalBest = calculatePersonalBest(
          sets,
          userContext.ownSessionIds,
          workout.type,
        )

        setResolved({
          key: currentKey,
          data: {
            workout,
            muscles,
            averageRate: score.avg_rate,
            totalRates: score.total_rates,
            userRate: userContext.userRate,
            personalBest,
            canRate: workout.public && workout.state,
            canDelete: canDeleteExercise(workout, userContext.user),
            exerciseType: workout.type,
          },
          error: null,
          isNotFound: false,
        })
      } catch (err) {
        if (isRequestCanceled(err) || signal.aborted) {
          return
        }
        if (getErrorStatus(err) === 404) {
          setResolved({
            key: currentKey,
            data: null,
            error: null,
            isNotFound: true,
          })
          return
        }
        setResolved({
          key: currentKey,
          data: null,
          error:
            err instanceof Error
              ? err.message
              : 'No se pudo cargar la ficha del ejercicio.',
          isNotFound: false,
        })
      }
    }

    void loadExerciseDetail()

    return () => {
      controller.abort()
    }
  }, [exerciseId, requestKey])

  const activeState = requestKey !== null && resolved?.key === requestKey ? resolved : null
  const isLoading = requestKey !== null && activeState === null
  const data = activeState?.data ?? null
  const error = activeState?.error ?? null
  const isNotFound = activeState?.isNotFound ?? false

  const rateExercise = useCallback(
    async (rate: number) => {
      if (!data || !data.canRate || isRatingSubmitting || requestKey === null) {
        return
      }

      const previousRate = data.userRate
      setRatingError(null)
      setIsRatingSubmitting(true)
      setResolved((current) =>
        current && current.key === requestKey && current.data
          ? { ...current, data: { ...current.data, userRate: rate } }
          : current,
      )

      try {
        await upsertWorkoutRate({ id_workout: data.workout.id, rate })
        const updatedScore = await getWorkoutScore(data.workout.id)
        setResolved((current) =>
          current && current.key === requestKey && current.data
            ? {
                ...current,
                data: {
                  ...current.data,
                  userRate: rate,
                  averageRate: updatedScore.avg_rate,
                  totalRates: updatedScore.total_rates,
                },
              }
            : current,
        )
      } catch (err) {
        setResolved((current) =>
          current && current.key === requestKey && current.data
            ? { ...current, data: { ...current.data, userRate: previousRate } }
            : current,
        )
        setRatingError(
          err instanceof Error
            ? err.message
            : 'No se pudo guardar tu valoración.',
        )
      } finally {
        setIsRatingSubmitting(false)
      }
    },
    [data, isRatingSubmitting, requestKey],
  )

  const deactivateExercise = useCallback(async (): Promise<boolean> => {
    if (!data || !data.canDelete || isDeleting) {
      return false
    }

    setDeleteError(null)
    setIsDeleting(true)

    try {
      await deleteWorkout(data.workout.id, { skipAuthRedirect: true })
      return true
    } catch (err) {
      setDeleteError(
        getErrorStatus(err) === 403
          ? 'No tienes permiso para desactivar este ejercicio.'
          : err instanceof Error
            ? err.message
            : 'No se pudo desactivar el ejercicio.',
      )
      return false
    } finally {
      setIsDeleting(false)
    }
  }, [data, isDeleting])

  return {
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
  }
}
