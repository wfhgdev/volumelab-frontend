import { PATHS } from '../routes/paths.ts'
import type { Workout } from '../types/catalog.ts'
import type { WorkoutSet } from '../types/training.ts'

type SessionAccess = { user_id: number; status: string; public: boolean }

export const sessionEntryState = { fromApp: true } as const

export function parseSessionId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null
  const sessionId = Number(value)
  return Number.isSafeInteger(sessionId) ? sessionId : null
}

export function getSessionPath(sessionId: number): string {
  return PATHS.SESSION_DETAIL.replace(':sessionId', String(sessionId))
}

export function getSessionContext(search: string): number | undefined {
  const query = new URLSearchParams(search)
  if (!query.has('sessionId')) return undefined
  return parseSessionId(query.get('sessionId') ?? undefined) ?? 0
}

export function withSessionContext(path: string, sessionId: number | undefined): string {
  return sessionId === undefined ? path : `${path}?sessionId=${sessionId}`
}

export function canViewSession(session: SessionAccess, userId: number): boolean {
  return session.user_id === userId || session.public
}

export function canEditSession(session: SessionAccess | null, userId: number | null): boolean {
  return session !== null && session.user_id === userId && session.status === 'ABIERTO'
}

export function canEditSessionObservation(session: SessionAccess | null, userId: number | null): boolean {
  return session !== null && session.user_id === userId
}

export function createUnavailableSessionWorkout(exerciseId: number, sets: ReadonlyArray<WorkoutSet>): Workout {
  return {
    id: exerciseId,
    name: `Ejercicio #${exerciseId} (no disponible)`,
    description: null,
    type: sets.some((set) => set.exercise_id === exerciseId && set.duration_second !== null) ? 'ISOMETRICO' : 'DINAMICO',
    is_bodyweight: false,
    allow_positive_ballast: false,
    allow_negative_ballast: false,
    public: false,
    state: false,
    image_start_url: null,
    image_end_url: null,
    created_by: null,
  }
}
