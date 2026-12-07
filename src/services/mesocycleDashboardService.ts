import type { Mesocycle, TrainingWeek } from '@/types/training'
import { sortMesocyclesForPicker } from '@/utils/sessionMetadata'
import { summarizeMesocycleSessions } from '@/utils/mesocycles'
import { getCurrentUser } from './authService'
import { listMesocycles } from './mesocycleService'
import { collectPages } from './pagination'
import { listTrainingWeeks } from './trainingWeekService'
import { listWorkoutSessions } from './workoutSessionService'
import { listWorkoutSets } from './workoutSetService'

export type MesocycleDashboard = { userId: number; mesocycles: Mesocycle[] }

export async function loadMesocycleDashboard(signal: AbortSignal): Promise<MesocycleDashboard> {
  const user = await getCurrentUser({ signal })
  const mesocycles = await collectPages((page, options) => listMesocycles({ ...page, user_id: user.id }, options), signal)
  return { userId: user.id, mesocycles: sortMesocyclesForPicker(mesocycles.filter((mesocycle) => mesocycle.user_id === user.id)) }
}

export async function loadMesocycleWeeks(mesocycleId: number, signal: AbortSignal): Promise<TrainingWeek[]> {
  const weeks = await collectPages((page, options) => listTrainingWeeks({ ...page, mesocycle_id: mesocycleId }, options), signal)
  return weeks.filter((week) => week.mesocycle_id === mesocycleId).sort((first, second) => first.week_order - second.week_order || first.id - second.id)
}

export async function loadMesocycleWeekSessions(userId: number, weekId: number, signal: AbortSignal) {
  const sessions = await collectPages((page, options) => listWorkoutSessions({ ...page, user_id: userId, week_id: weekId }, options), signal)
  const ownSessions = sessions.filter((session) => session.user_id === userId && session.week_id === weekId)
  const sets = await Promise.all(ownSessions.map((session) => collectPages(
    (page, options) => listWorkoutSets({ ...page, session_id: session.id }, options), signal,
  )))
  return summarizeMesocycleSessions(ownSessions, sets.flat(), userId, weekId)
}
