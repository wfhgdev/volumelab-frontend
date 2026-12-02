import type { CurrentWeek, Workout, WorkoutSession } from '@/types/home'

export type SearchCategory = 'all' | 'private' | 'public' | 'workouts'

export function getLocalDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function getCurrentWeeks(weeks: CurrentWeek[], today = getLocalDate()): CurrentWeek[] {
  return weeks.filter((week) => week.start_date <= today && today <= week.end_date)
}

export function getOwnSessions(sessions: WorkoutSession[], userId: number): WorkoutSession[] {
  return sessions.filter((session) => session.user_id === userId)
    .sort((first, second) => second.session_date.localeCompare(first.session_date) || second.id - first.id)
}

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim()
}

export function filterSearchSessions(sessions: WorkoutSession[], userId: number, category: SearchCategory, query: string): WorkoutSession[] {
  if (category === 'workouts') return []
  const normalizedQuery = normalizeSearch(query)
  return sessions.filter((session) => {
    if (!session.public && session.user_id !== userId) return false
    if (category === 'private' && (session.public || session.user_id !== userId)) return false
    if (category === 'public' && !session.public) return false
    return normalizeSearch(`${session.title || 'Sesión de entrenamiento'} ${session.observation || ''}`).includes(normalizedQuery)
  })
}

export function filterSearchWorkouts(workouts: Workout[], category: SearchCategory, query: string): Workout[] {
  if (category === 'private' || category === 'public') return []
  const normalizedQuery = normalizeSearch(query)
  return workouts.filter((workout) => workout.state && normalizeSearch(`${workout.name} ${workout.description || ''}`).includes(normalizedQuery))
}

export function formatSessionDate(value: string): string {
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`))
}
