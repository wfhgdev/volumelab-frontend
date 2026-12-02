import { isAxiosError } from 'axios'
import api from '@/services/api'
import {
  PUBLIC_EXERCISES_LIMIT,
  type ExerciseType,
  type MuscleGroup,
  type MuscleWorkout,
  type PublicSession,
  type SessionScore,
  type SessionStatus,
  type Workout,
  type WorkoutScore,
} from '@/types/catalog'

const MUSCLE_GROUPS_ENDPOINT = '/muscle-groups/'
const WORKOUTS_ENDPOINT = '/workouts/'
const MUSCLE_WORKOUTS_ENDPOINT = '/muscle-workouts/'
const WORKOUT_RATES_ENDPOINT = '/workout-rates'
const WORKOUT_SESSIONS_ENDPOINT = '/workout-sessions/'
const SESSION_RATES_ENDPOINT = '/session-rates'

const DEFAULT_MUSCLE_GROUPS_LIMIT = 100
const DEFAULT_MUSCLE_WORKOUTS_LIMIT = 500
const DEFAULT_PAGE_LIMIT = 20

export type FetchWorkoutsParams = {
  skip?: number
  limit?: number
  createdBy?: number
  type?: ExerciseType
  isPublic?: boolean
  state?: boolean
}

export type FetchPublicSessionsParams = {
  skip?: number
  limit?: number
  status?: SessionStatus
}

export function isRequestCanceled(error: unknown): boolean {
  if (isAxiosError(error) && error.code === 'ERR_CANCELED') {
    return true
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return true
  }
  return error instanceof Error && (error.name === 'CanceledError' || error.name === 'AbortError')
}

function buildCatalogErrorMessage(error: unknown, fallbackMessage: string): string {
  if (!isAxiosError(error)) {
    return 'Ha ocurrido un error inesperado.'
  }
  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }
  if (error.response.status === 404) {
    return 'El recurso solicitado no existe.'
  }
  return fallbackMessage
}

function buildQueryParams(entries: Record<string, string | number | boolean | undefined>) {
  const queryParams: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(entries)) {
    if (value !== undefined) {
      queryParams[key] = value
    }
  }
  return queryParams
}

export async function fetchMuscleGroups(signal?: AbortSignal): Promise<MuscleGroup[]> {
  try {
    const response = await api.get<MuscleGroup[]>(MUSCLE_GROUPS_ENDPOINT, {
      params: { skip: 0, limit: DEFAULT_MUSCLE_GROUPS_LIMIT },
      signal,
    })
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudieron cargar los grupos musculares.'),
      { cause: error },
    )
  }
}

export async function fetchWorkouts(
  params: FetchWorkoutsParams = {},
  signal?: AbortSignal,
): Promise<Workout[]> {
  try {
    const queryParams = buildQueryParams({
      skip: params.skip ?? 0,
      limit: params.limit ?? DEFAULT_PAGE_LIMIT,
      created_by: params.createdBy,
      type: params.type,
      public: params.isPublic,
      state: params.state ?? true,
    })
    const response = await api.get<Workout[]>(WORKOUTS_ENDPOINT, {
      params: queryParams,
      signal,
    })
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudieron cargar los ejercicios.'),
      { cause: error },
    )
  }
}

export async function fetchWorkoutById(
  workoutId: number,
  signal?: AbortSignal,
): Promise<Workout> {
  try {
    const response = await api.get<Workout>(`${WORKOUTS_ENDPOINT}${workoutId}`, { signal })
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudo cargar el detalle del ejercicio.'),
      { cause: error },
    )
  }
}

export async function fetchMuscleWorkoutsByGroup(
  muscleGroupId: number,
  signal?: AbortSignal,
): Promise<MuscleWorkout[]> {
  try {
    const response = await api.get<MuscleWorkout[]>(MUSCLE_WORKOUTS_ENDPOINT, {
      params: {
        muscle_group_id: muscleGroupId,
        skip: 0,
        limit: DEFAULT_MUSCLE_WORKOUTS_LIMIT,
      },
      signal,
    })
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudieron filtrar los ejercicios por grupo muscular.'),
      { cause: error },
    )
  }
}

export async function fetchWorkoutScore(
  workoutId: number,
  signal?: AbortSignal,
): Promise<WorkoutScore | null> {
  try {
    const response = await api.get<WorkoutScore>(
      `${WORKOUT_RATES_ENDPOINT}/workout/${workoutId}/score`,
      { signal },
    )
    if (response.data.total_rates <= 0) {
      return null
    }
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    if (isAxiosError(error) && error.response?.status === 404) {
      return null
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudo cargar la valoración del ejercicio.'),
      { cause: error },
    )
  }
}

export async function fetchWorkoutScoresBatch(
  workoutIds: number[],
  signal?: AbortSignal,
): Promise<Record<number, WorkoutScore | null>> {
  const uniqueIds = Array.from(new Set(workoutIds))
  if (uniqueIds.length === 0) {
    return {}
  }

  const entries = await Promise.all(
    uniqueIds.map(async (workoutId): Promise<readonly [number, WorkoutScore | null]> => {
      try {
        const score = await fetchWorkoutScore(workoutId, signal)
        return [workoutId, score]
      } catch (error) {
        if (isRequestCanceled(error)) {
          throw error
        }
        return [workoutId, null]
      }
    }),
  )

  return Object.fromEntries(entries)
}

export async function fetchPublicWorkoutsCount(
  userId: number,
  signal?: AbortSignal,
): Promise<number> {
  try {
    const response = await api.get<Workout[]>(WORKOUTS_ENDPOINT, {
      params: {
        created_by: userId,
        public: true,
        limit: PUBLIC_EXERCISES_LIMIT,
      },
      signal,
    })
    return response.data.length
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudo obtener el conteo de ejercicios públicos.'),
      { cause: error },
    )
  }
}

export async function fetchPublicSessions(
  params: FetchPublicSessionsParams = {},
  signal?: AbortSignal,
): Promise<PublicSession[]> {
  try {
    const queryParams = buildQueryParams({
      public: true,
      skip: params.skip ?? 0,
      limit: params.limit ?? DEFAULT_PAGE_LIMIT,
      status: params.status,
    })
    const response = await api.get<PublicSession[]>(WORKOUT_SESSIONS_ENDPOINT, {
      params: queryParams,
      signal,
    })
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudieron cargar las sesiones públicas.'),
      { cause: error },
    )
  }
}

export async function fetchPublicSessionsCount(
  userId: number,
  signal?: AbortSignal,
): Promise<number> {
  try {
    const response = await api.get<PublicSession[]>(WORKOUT_SESSIONS_ENDPOINT, {
      params: {
        public: true,
        limit: DEFAULT_MUSCLE_WORKOUTS_LIMIT,
      },
      signal,
    })
    return response.data.filter((session) => session.user_id === userId && session.public).length
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudo obtener el conteo de sesiones públicas.'),
      { cause: error },
    )
  }
}

export async function fetchSessionScore(
  sessionId: number,
  signal?: AbortSignal,
): Promise<SessionScore | null> {
  try {
    const response = await api.get<SessionScore>(
      `${SESSION_RATES_ENDPOINT}/session/${sessionId}/score`,
      { signal },
    )
    if (response.data.total_rates <= 0) {
      return null
    }
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    if (isAxiosError(error) && error.response?.status === 404) {
      return null
    }
    throw new Error(
      buildCatalogErrorMessage(error, 'No se pudo cargar la valoración de la sesión.'),
      { cause: error },
    )
  }
}

export async function fetchSessionScoresBatch(
  sessionIds: number[],
  signal?: AbortSignal,
): Promise<Record<number, SessionScore | null>> {
  const uniqueIds = Array.from(new Set(sessionIds))
  if (uniqueIds.length === 0) {
    return {}
  }

  const entries = await Promise.all(
    uniqueIds.map(async (sessionId): Promise<readonly [number, SessionScore | null]> => {
      try {
        const score = await fetchSessionScore(sessionId, signal)
        return [sessionId, score]
      } catch (error) {
        if (isRequestCanceled(error)) {
          throw error
        }
        return [sessionId, null]
      }
    }),
  )

  return Object.fromEntries(entries)
}
