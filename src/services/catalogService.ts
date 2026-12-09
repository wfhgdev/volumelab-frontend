import { PUBLIC_EXERCISES_LIMIT } from '@/types/catalog'
import { getCurrentUser } from './authService'
import { listMuscleGroups } from './muscleGroupService'
import { listMuscleWorkouts } from './muscleWorkoutService'
import { collectPages } from './pagination'
import { isRequestCanceled, type RequestOptions } from './serviceHelper'
import { listWorkouts } from './workoutService'
import { listWorkoutSessions } from './workoutSessionService'

const spanishOrder = new Intl.Collator('es', { sensitivity: 'base' })

export async function loadCatalogExercises(signal: AbortSignal) {
  const workouts = await collectPages((page, options) => listWorkouts({ ...page, state: true }, options), signal)
  return workouts.sort((first, second) => spanishOrder.compare(first.name, second.name))
}

export async function loadCatalogSessions(signal: AbortSignal) {
  const sessions = await collectPages((page, options) => listWorkoutSessions({ ...page, public: true }, options), signal)
  return sessions.filter((session) => session.public).sort((first, second) =>
    spanishOrder.compare(first.title ?? 'Sesión sin título', second.title ?? 'Sesión sin título'),
  )
}

export async function loadCatalogMuscleGroups(signal: AbortSignal) {
  const groups = await collectPages(listMuscleGroups, signal)
  return groups.sort((first, second) => spanishOrder.compare(first.name, second.name))
}

export async function loadGroupWorkoutIds(groupId: number, signal: AbortSignal) {
  const relations = await collectPages(
    (page, options) => listMuscleWorkouts({ ...page, muscle_group_id: groupId }, options),
    signal,
  )
  return new Set(relations.map((relation) => relation.workout_id))
}

export async function loadPublicQuota(signal: AbortSignal) {
  const user = await getCurrentUser({ signal })
  const [workouts, sessions] = await Promise.all([
    listWorkouts({ created_by: user.id, public: true, limit: PUBLIC_EXERCISES_LIMIT }, { signal }),
    collectPages((page, options) => listWorkoutSessions({ ...page, user_id: user.id, public: true }, options), signal),
  ])
  return {
    exercises: workouts.length,
    sessions: sessions.filter((session) => session.user_id === user.id && session.public).length,
  }
}

export async function attachCatalogScores<T extends { id: number }, S extends { total_rates: number }>(
  items: T[],
  cache: Map<number, S | null>,
  getScore: (id: number, options: RequestOptions) => Promise<S>,
  signal: AbortSignal,
) {
  const missing = [...new Set(items.map((item) => item.id))].filter((id) => !cache.has(id))
  const scores = await Promise.all(missing.map(async (id): Promise<S | null> => {
    try {
      const score = await getScore(id, { signal })
      return score.total_rates > 0 ? score : null
    } catch (error) {
      if (isRequestCanceled(error) || signal.aborted) throw error
      return null
    }
  }))
  signal.throwIfAborted()
  missing.forEach((id, index) => cache.set(id, scores[index]))
  return items.map((item) => ({ ...item, score: cache.get(item.id) ?? null }))
}
