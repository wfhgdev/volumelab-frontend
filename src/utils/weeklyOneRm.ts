import type { WorkoutSession, WorkoutSet } from '@/services/progressService'

export type WeeklyOneRmPoint = {
  weekStart: string
  value: number
}

function startOfWeek(dateString: string): string {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const weekday = date.getUTCDay()
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday
  date.setUTCDate(date.getUTCDate() + mondayOffset)
  return date.toISOString().slice(0, 10)
}

export function buildWeeklyOneRmByExercise(
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  userId: number,
): Map<number, WeeklyOneRmPoint[]> {
  const ownSessions = sessions.filter((session) => session.user_id === userId)
  const sessionById = new Map(ownSessions.map((session) => [session.id, session]))
  const buckets = new Map<number, Map<string, { sum: number; count: number }>>()

  for (const set of sets) {
    const session = sessionById.get(set.session_id)
    if (!session) continue

    const value = set.one_rm_kg
    if (value === null || !Number.isFinite(value) || value <= 0) continue

    const weekStart = startOfWeek(session.session_date)
    let exerciseBuckets = buckets.get(set.exercise_id)
    if (!exerciseBuckets) {
      exerciseBuckets = new Map<string, { sum: number; count: number }>()
      buckets.set(set.exercise_id, exerciseBuckets)
    }

    const bucket = exerciseBuckets.get(weekStart) ?? { sum: 0, count: 0 }
    bucket.sum += value
    bucket.count += 1
    exerciseBuckets.set(weekStart, bucket)
  }

  const result = new Map<number, WeeklyOneRmPoint[]>()
  for (const [exerciseId, exerciseBuckets] of buckets) {
    const points = [...exerciseBuckets.entries()]
      .sort(([first], [second]) => first.localeCompare(second))
      .map(([weekStart, bucket]) => ({
        weekStart,
        value: Number((bucket.sum / bucket.count).toFixed(2)),
      }))
    result.set(exerciseId, points)
  }

  return result
}
