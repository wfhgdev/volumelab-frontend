import type { HomeData } from '@/types/home'
import { getCurrentUser } from './authService'
import { listMesocycles } from './mesocycleService'
import { collectPages } from './pagination'
import { listTrainingWeeks } from './trainingWeekService'
import { listWorkouts } from './workoutService'
import { listWorkoutSessions } from './workoutSessionService'

export async function fetchHomeData(signal: AbortSignal): Promise<HomeData> {
  const user = await getCurrentUser({ signal })
  const [sessions, mesocycles] = await Promise.all([
    collectPages(listWorkoutSessions, signal),
    collectPages((page, options) => listMesocycles({ ...page, user_id: user.id, status: 'ACTIVO' }, options), signal),
  ])
  const ownedMesocycles = mesocycles.filter((mesocycle) => mesocycle.user_id === user.id)
  const weekGroups = await Promise.all(ownedMesocycles.map(async (mesocycle) => {
    const weeks = await collectPages(
      (page, options) => listTrainingWeeks({ ...page, mesocycle_id: mesocycle.id }, options),
      signal,
    )
    return weeks.map((week) => ({ ...week, mesocycleName: mesocycle.name }))
  }))
  return { user, sessions, weeks: weekGroups.flat() }
}

export function fetchSearchWorkouts(signal: AbortSignal) {
  return collectPages((page, options) => listWorkouts({ ...page, state: true }, options), signal)
}
