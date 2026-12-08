import { useCallback, useEffect, useState } from 'react'
import { getCurrentUser } from '@/services/authService'
import { listMuscleGroups } from '@/services/muscleGroupService'
import { isRequestCanceled } from '@/services/serviceHelper'
import { createWorkoutWithMuscles, listWorkouts } from '@/services/workoutService'
import { PUBLIC_EXERCISES_LIMIT, type MuscleGroup } from '@/types/catalog'
import type { CreateExerciseResult, CreateExerciseSubmission } from '@/types/createExercise'

const MUSCLE_GROUPS_LIMIT = 100

type ResolvedCreateExerciseState = {
  token: number
  muscleGroups: MuscleGroup[]
  publicExercisesCount: number
  error: string | null
}

function sortMuscleGroupsAlphabetically(groups: MuscleGroup[]): MuscleGroup[] {
  return [...groups].sort((first, second) =>
    first.name.localeCompare(second.name, 'es', { sensitivity: 'base' }),
  )
}

export function useCreateExercise() {
  const [reloadToken, setReloadToken] = useState(0)
  const [resolved, setResolved] = useState<ResolvedCreateExerciseState | null>(null)

  const reload = useCallback(() => {
    setReloadToken((previous) => previous + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const currentToken = reloadToken

    async function loadInitialData() {
      try {
        const publicCountPromise = getCurrentUser({ signal })
          .then((user) =>
            listWorkouts(
              { created_by: user.id, public: true, limit: PUBLIC_EXERCISES_LIMIT },
              { signal },
            ),
          )
          .then((workouts) => workouts.length)
          .catch((error) => {
            if (isRequestCanceled(error) || signal.aborted) {
              throw error
            }
            return 0
          })

        const [muscleGroups, publicExercisesCount] = await Promise.all([
          listMuscleGroups({ limit: MUSCLE_GROUPS_LIMIT }, { signal }),
          publicCountPromise,
        ])

        if (signal.aborted) {
          return
        }

        setResolved({
          token: currentToken,
          muscleGroups: sortMuscleGroupsAlphabetically(muscleGroups),
          publicExercisesCount,
          error: null,
        })
      } catch (error) {
        if (isRequestCanceled(error) || signal.aborted) {
          return
        }
        setResolved({
          token: currentToken,
          muscleGroups: [],
          publicExercisesCount: 0,
          error:
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar los datos para crear el ejercicio.',
        })
      }
    }

    void loadInitialData()

    return () => {
      controller.abort()
    }
  }, [reloadToken])

  const activeState = resolved?.token === reloadToken ? resolved : null
  const isLoading = activeState === null
  const muscleGroups = activeState?.muscleGroups ?? []
  const publicExercisesCount = activeState?.publicExercisesCount ?? 0
  const loadError = activeState?.error ?? null
  const isPublicLimitReached = publicExercisesCount >= PUBLIC_EXERCISES_LIMIT

  const createExercise = useCallback(
    async (submission: CreateExerciseSubmission): Promise<CreateExerciseResult> => {
      return createWorkoutWithMuscles(submission)
    },
    [],
  )

  return {
    muscleGroups,
    publicExercisesCount,
    publicExercisesLimit: PUBLIC_EXERCISES_LIMIT,
    isPublicLimitReached,
    isLoading,
    loadError,
    reload,
    createExercise,
  }
}
