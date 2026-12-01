import type {
  WorkoutRate,
  WorkoutRateCreate,
  WorkoutRateListParams,
  WorkoutRateUpdate,
  WorkoutScore,
} from '@/types/tracking'
import api from './api'
import { createCrudService, runRequest } from './serviceHelper'

const BASE_PATH = '/workout-rates'

const workoutRateCrud = createCrudService<
  WorkoutRate,
  WorkoutRateCreate,
  WorkoutRateUpdate,
  WorkoutRateListParams
>(BASE_PATH, {
  list: 'No se pudieron obtener las valoraciones del ejercicio.',
  get: 'No se pudo obtener la valoración del ejercicio.',
  create: 'No se pudo registrar la valoración del ejercicio.',
  update: 'No se pudo actualizar la valoración del ejercicio.',
  remove: 'No se pudo eliminar la valoración del ejercicio.',
})

export const listWorkoutRates = workoutRateCrud.list
export const getWorkoutRate = workoutRateCrud.getById
export const createWorkoutRate = workoutRateCrud.create
export const updateWorkoutRate = workoutRateCrud.update
export const deleteWorkoutRate = workoutRateCrud.remove

export function upsertWorkoutRate(payload: WorkoutRateCreate): Promise<WorkoutRate> {
  return runRequest<WorkoutRate>(
    () => api.post<WorkoutRate>(`${BASE_PATH}/upsert`, payload),
    'No se pudo guardar la valoración del ejercicio.',
  )
}

export function getWorkoutScore(workoutId: number): Promise<WorkoutScore> {
  return runRequest<WorkoutScore>(
    () => api.get<WorkoutScore>(`${BASE_PATH}/workout/${workoutId}/score`),
    'No se pudo obtener la puntuación del ejercicio.',
  )
}

export function getUserWorkoutRate(workoutId: number, userId: number): Promise<WorkoutRate> {
  return runRequest<WorkoutRate>(
    () => api.get<WorkoutRate>(`${BASE_PATH}/workout/${workoutId}/user/${userId}`),
    'No se pudo obtener la valoración del usuario.',
  )
}
