import type {
  WorkoutRate,
  WorkoutRateCreate,
  WorkoutScore,
} from '@/types/tracking'
import api from './api'
import {
  getErrorStatus,
  runRequest,
  type RequestOptions,
} from './serviceHelper'

const BASE_PATH = '/workout-rates'

export function upsertWorkoutRate(payload: WorkoutRateCreate): Promise<WorkoutRate> {
  return runRequest<WorkoutRate>(
    () => api.post<WorkoutRate>(`${BASE_PATH}/upsert`, payload),
    'No se pudo guardar la valoración del ejercicio.',
  )
}

export function getWorkoutScore(
  workoutId: number,
  options?: RequestOptions,
): Promise<WorkoutScore> {
  return runRequest<WorkoutScore>(
    () =>
      api.get<WorkoutScore>(`${BASE_PATH}/workout/${workoutId}/score`, {
        signal: options?.signal,
      }),
    'No se pudo obtener la puntuación del ejercicio.',
  )
}

function getUserWorkoutRate(
  workoutId: number,
  userId: number,
  options?: RequestOptions,
): Promise<WorkoutRate> {
  return runRequest<WorkoutRate>(
    () =>
      api.get<WorkoutRate>(`${BASE_PATH}/workout/${workoutId}/user/${userId}`, {
        signal: options?.signal,
      }),
    'No se pudo obtener la valoración del usuario.',
  )
}

export async function getOptionalUserWorkoutRate(
  workoutId: number,
  userId: number,
  options?: RequestOptions,
): Promise<WorkoutRate | null> {
  try {
    return await getUserWorkoutRate(workoutId, userId, options)
  } catch (error) {
    if (getErrorStatus(error) === 404) {
      return null
    }
    throw error
  }
}
