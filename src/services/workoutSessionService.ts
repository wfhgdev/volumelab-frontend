import type {
  ExportFormat,
  WorkoutSession,
  WorkoutSessionCreate,
  WorkoutSessionListParams,
  WorkoutSessionUpdate,
} from '@/types/training'
import api from './api'
import { createCrudService, runRequest } from './serviceHelper'

const workoutSessionCrud = createCrudService<
  WorkoutSession,
  WorkoutSessionCreate,
  WorkoutSessionUpdate,
  WorkoutSessionListParams
>('/workout-sessions', {
  list: 'No se pudieron obtener las sesiones de entrenamiento.',
  get: 'No se pudo obtener la sesión de entrenamiento.',
  create: 'No se pudo crear la sesión de entrenamiento.',
  update: 'No se pudo actualizar la sesión de entrenamiento.',
  remove: 'No se pudo eliminar la sesión de entrenamiento.',
})

export const listWorkoutSessions = workoutSessionCrud.list
export const getWorkoutSession = workoutSessionCrud.getById
export const createWorkoutSession = workoutSessionCrud.create
export const updateWorkoutSession = workoutSessionCrud.update
export const deleteWorkoutSession = workoutSessionCrud.remove

export function exportWorkoutSession(
  workoutSessionId: number,
  format: ExportFormat = 'csv',
): Promise<Blob> {
  return runRequest<Blob>(
    () =>
      api.get<Blob>(`/workout-sessions/${workoutSessionId}/export`, {
        params: { format },
        responseType: 'blob',
      }),
    'No se pudo exportar la sesión de entrenamiento.',
  )
}
