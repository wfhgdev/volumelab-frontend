import type { WorkoutSession, WorkoutSet } from '@/services/progressService'
import {
  formatDayLabel,
  getDayKey,
  getPeriodWindowKeys,
  MAX_DAY_POINTS,
  MAX_WEEK_POINTS,
  startOfWeekKey,
  type Period,
} from './periods.ts'

export type { Period }

export type OneRmPoint = {
  key: string
  label: string
  value: number | null
}

// Backward-compatible alias
export type WeeklyOneRmPoint = OneRmPoint & { weekStart: string }

function buildMap(
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  userId: number,
  period: Period,
): Map<number, OneRmPoint[]> {
  const ownSessions = sessions.filter((session) => session.user_id === userId)
  const sessionById = new Map(ownSessions.map((session) => [session.id, session]))
  const buckets = new Map<number, Map<string, { sum: number; count: number }>>()
  const getKey = period === 'day' ? getDayKey : startOfWeekKey

  for (const set of sets) {
    if (!set.completed) continue
    const session = sessionById.get(set.session_id)
    if (!session) continue

    const value = set.one_rm_kg
    if (value === null || !Number.isFinite(value) || value <= 0) continue

    const key = getKey(session.session_date)
    let exerciseBuckets = buckets.get(set.exercise_id)
    if (!exerciseBuckets) {
      exerciseBuckets = new Map<string, { sum: number; count: number }>()
      buckets.set(set.exercise_id, exerciseBuckets)
    }

    const bucket = exerciseBuckets.get(key) ?? { sum: 0, count: 0 }
    bucket.sum += value
    bucket.count += 1
    exerciseBuckets.set(key, bucket)
  }

  const result = new Map<number, OneRmPoint[]>()
  for (const [exerciseId, exerciseBuckets] of buckets) {
    const sortedKeys = [...exerciseBuckets.keys()].sort((a, b) => a.localeCompare(b))
    if (sortedKeys.length === 0) continue
    const maxPoints = period === 'day' ? MAX_DAY_POINTS : MAX_WEEK_POINTS
    const windowKeys = getPeriodWindowKeys(period, maxPoints)

    const points = windowKeys.map((key) => {
      const bucket = exerciseBuckets.get(key)
      return {
        key,
        weekStart: key,
        label: formatDayLabel(key),
        value: bucket ? Number((bucket.sum / bucket.count).toFixed(2)) : null,
      }
    })
    result.set(exerciseId, points)
  }

  return result
}

export function buildWeeklyOneRmByExercise(
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  userId: number,
): Map<number, OneRmPoint[]> {
  return buildMap(sessions, sets, userId, 'week')
}

export function buildDailyOneRmByExercise(
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  userId: number,
): Map<number, OneRmPoint[]> {
  return buildMap(sessions, sets, userId, 'day')
}
