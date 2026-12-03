import type {
  ExportFormat,
  WorkoutSession,
  WorkoutSessionCreate,
  WorkoutSessionListParams,
  WorkoutSessionUpdate,
} from '@/types/training'
import api from './api'
import { createCrudService, runRequest, type RequestOptions } from './serviceHelper'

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

const SESSION_PAGE_SIZE = 500

export async function listOwnSessionIds(
  userId: number,
  options?: RequestOptions,
): Promise<Set<number>> {
  const ownSessionIds = new Set<number>()
  let skip = 0

  while (true) {
    const page = await workoutSessionCrud.list(
      { user_id: userId, skip, limit: SESSION_PAGE_SIZE },
      options,
    )
    for (const session of page) {
      if (session.user_id === userId) {
        ownSessionIds.add(session.id)
      }
    }
    if (page.length < SESSION_PAGE_SIZE) {
      break
    }
    skip += SESSION_PAGE_SIZE
  }

  return ownSessionIds
}

export async function findLatestOpenSession(
  userId: number,
  options?: RequestOptions,
): Promise<WorkoutSession | null> {
  let skip = 0

  while (true) {
    const page = await workoutSessionCrud.list(
      { user_id: userId, status: 'ABIERTO', skip, limit: SESSION_PAGE_SIZE },
      options,
    )
    const match = page.find(
      (session) => session.user_id === userId && session.status === 'ABIERTO',
    )
    if (match) {
      return match
    }
    if (page.length < SESSION_PAGE_SIZE) {
      break
    }
    skip += SESSION_PAGE_SIZE
  }

  return null
}
