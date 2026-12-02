import type { PublicSession, Workout } from '@/types/catalog'

const UNTITLED_SESSION_LABEL = 'Sesión sin título'

export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function filterWorkoutsByQuery<T extends Pick<Workout, 'name' | 'description'>>(
  workouts: ReadonlyArray<T>,
  query: string,
): T[] {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) {
    return [...workouts]
  }

  return workouts.filter((workout) => {
    const searchable = `${workout.name} ${workout.description ?? ''}`
    return normalizeSearchText(searchable).includes(normalizedQuery)
  })
}

export function filterPublicSessionsByQuery<T extends Pick<PublicSession, 'title' | 'observation'>>(
  sessions: ReadonlyArray<T>,
  query: string,
): T[] {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) {
    return [...sessions]
  }

  return sessions.filter((session) => {
    const title = session.title?.trim() || UNTITLED_SESSION_LABEL
    const searchable = `${title} ${session.observation ?? ''}`
    return normalizeSearchText(searchable).includes(normalizedQuery)
  })
}
