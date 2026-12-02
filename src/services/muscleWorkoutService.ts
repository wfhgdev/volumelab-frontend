import type {
  MuscleWorkout,
  MuscleWorkoutCreate,
  MuscleWorkoutListParams,
  MuscleWorkoutUpdate,
} from '@/types/catalog'
import api from './api'
import { runRequest, runVoidRequest, type RequestOptions } from './serviceHelper'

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

export function getMuscleWorkout(
  workoutId: number,
  muscleGroupId: number,
): Promise<MuscleWorkout> {
  return runRequest<MuscleWorkout>(
    () => api.get<MuscleWorkout>(`${BASE_PATH}/${workoutId}/${muscleGroupId}`),
    'No se pudo obtener la asociación muscular.',
  )
}

export function createMuscleWorkout(payload: MuscleWorkoutCreate): Promise<MuscleWorkout> {
  return runRequest<MuscleWorkout>(
    () => api.post<MuscleWorkout>(`${BASE_PATH}/`, payload),
    'No se pudo crear la asociación muscular.',
  )
}

export function updateMuscleWorkout(
  workoutId: number,
  muscleGroupId: number,
  payload: MuscleWorkoutUpdate,
): Promise<MuscleWorkout> {
  return runRequest<MuscleWorkout>(
    () => api.put<MuscleWorkout>(`${BASE_PATH}/${workoutId}/${muscleGroupId}`, payload),
    'No se pudo actualizar la asociación muscular.',
  )
}

export function deleteMuscleWorkout(workoutId: number, muscleGroupId: number): Promise<void> {
  return runVoidRequest(
    () => api.delete(`${BASE_PATH}/${workoutId}/${muscleGroupId}`),
    'No se pudo eliminar la asociación muscular.',
  )
}
