import type { WorkoutSession } from '@/types/training'
import { normalizeSearchText } from './catalogSearch.ts'

export type SessionVisibility = 'private' | 'public'

export const DEFAULT_SESSION_TITLE = 'Sesión de entrenamiento'

type SessionTitleSource = Pick<WorkoutSession, 'title'>
type SessionOrderSource = Pick<WorkoutSession, 'id' | 'session_date'>
type SessionFilterSource = Pick<WorkoutSession, 'title' | 'public'>

export function getSessionTitle(session: SessionTitleSource): string {
  const title = session.title?.trim()
  return title && title.length > 0 ? title : DEFAULT_SESSION_TITLE
}

export function sortSessionsByDateDesc<T extends SessionOrderSource>(
  sessions: ReadonlyArray<T>,
): T[] {
  return [...sessions].sort(
    (first, second) =>
      second.session_date.localeCompare(first.session_date) || second.id - first.id,
  )
}

export function filterSessions<T extends SessionFilterSource>(
  sessions: ReadonlyArray<T>,
  visibility: SessionVisibility,
  query: string,
): T[] {
  const byVisibility = sessions.filter((session) =>
    visibility === 'public' ? session.public : !session.public,
  )
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) {
    return byVisibility
  }
  return byVisibility.filter((session) =>
    normalizeSearchText(getSessionTitle(session)).includes(normalizedQuery),
  )
}
