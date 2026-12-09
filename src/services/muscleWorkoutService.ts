import type {
  MuscleWorkout,
  MuscleWorkoutCreate,
  MuscleWorkoutListParams,
} from '@/types/catalog'
import api from './api'
import { runRequest, type RequestOptions } from './serviceHelper'

const BASE_PATH = '/muscle-workouts'

export function listMuscleWorkouts(
  params?: MuscleWorkoutListParams,
  options?: RequestOptions,
): Promise<MuscleWorkout[]> {
  return runRequest<MuscleWorkout[]>(
    () => api.get<MuscleWorkout[]>(`${BASE_PATH}/`, { params, signal: options?.signal }),
    'No se pudieron obtener las asociaciones musculares.',
  )
}

export function createMuscleWorkout(payload: MuscleWorkoutCreate): Promise<MuscleWorkout> {
  return runRequest<MuscleWorkout>(
    () => api.post<MuscleWorkout>(`${BASE_PATH}/`, payload),
    'No se pudo crear la asociación muscular.',
  )
}
