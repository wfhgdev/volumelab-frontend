import type { ExerciseType } from '@/types/catalog'
import type {
  ExportFormat,
  WorkoutSession,
  WorkoutSessionCreate,
  WorkoutSessionListParams,
  WorkoutSessionUpdate,
  WorkoutSet,
} from '@/types/training'
import {
  getLatestBodyweightKg,
  getLocalTodayIsoDate,
  resolveNextSetPosition,
} from '@/utils/activeSession'
import { canEditSession } from '@/utils/sessionNavigation'
import api from './api'
import { getCurrentUser } from './authService'
import { createCrudService, runRequest, ServiceError, type RequestOptions } from './serviceHelper'
import { listWeightHistory } from './weightHistoryService'
import { createWorkoutSet, listWorkoutSets } from './workoutSetService'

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

export async function listOwnWorkoutSessions(
  userId: number,
  options?: RequestOptions,
): Promise<WorkoutSession[]> {
  const sessionsById = new Map<number, WorkoutSession>()
  let skip = 0

  while (true) {
    const page = await workoutSessionCrud.list(
      { user_id: userId, skip, limit: SESSION_PAGE_SIZE },
      options,
    )
    for (const session of page) {
      if (session.user_id === userId) {
        sessionsById.set(session.id, session)
      }
    }
    if (page.length < SESSION_PAGE_SIZE) {
      break
    }
    skip += page.length
  }

  return [...sessionsById.values()]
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

const DEFAULT_SESSION_TITLE = 'Sesión de entrenamiento'
const WEIGHT_HISTORY_LIMIT = 100
const SESSION_SETS_LIMIT = 500

export type AddExerciseToSessionResult = {
  session: WorkoutSession
  workoutSet: WorkoutSet
  createdNewSession: boolean
  isAdditionalSet: boolean
}

export async function addExerciseToActiveSession(
  exerciseId: number,
  exerciseType: ExerciseType,
  targetSessionId?: number,
): Promise<AddExerciseToSessionResult> {
  if (targetSessionId !== undefined && (!Number.isSafeInteger(targetSessionId) || targetSessionId < 1)) {
    throw new ServiceError('La sesión seleccionada no es válida.')
  }
  const user = await getCurrentUser()
  let session = targetSessionId === undefined
    ? await findLatestOpenSession(user.id)
    : await getWorkoutSession(targetSessionId)
  if (session && !canEditSession(session, user.id)) {
    throw new ServiceError('Solo puedes añadir ejercicios a una sesión propia abierta.')
  }
  let createdNewSession = false

  if (!session) {
    const weights = await listWeightHistory({
      user_id: user.id,
      limit: WEIGHT_HISTORY_LIMIT,
    })
    const latestWeight = getLatestBodyweightKg(weights)
    session = await createWorkoutSession({
      title: DEFAULT_SESSION_TITLE,
      session_date: getLocalTodayIsoDate(),
      public: false,
      status: 'ABIERTO',
      week_id: null,
      current_bodyweight_kg: latestWeight,
    })
    createdNewSession = true
  }

  const existingSets = createdNewSession
    ? []
    : await listWorkoutSets({ session_id: session.id, limit: SESSION_SETS_LIMIT })

  const { exerciseOrder, setNumber, isAdditionalSet } = resolveNextSetPosition(
    existingSets,
    exerciseId,
  )

  const workoutSet = await createWorkoutSet({
    session_id: session.id,
    exercise_id: exerciseId,
    exercise_order: exerciseOrder,
    set_number: setNumber,
    reps: exerciseType === 'DINAMICO' ? 1 : null,
    duration_second: exerciseType === 'ISOMETRICO' ? 1 : null,
    rir: 0,
    completed: false,
  })

  return {
    session,
    workoutSet,
    createdNewSession,
    isAdditionalSet,
  }
}
