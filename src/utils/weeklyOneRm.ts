import type { WorkoutSession, WorkoutSet } from '@/services/progressService'

export type Period = 'day' | 'week'

export type OneRmPoint = {
  key: string
  label: string
  value: number | null
}

// Backward-compatible alias
export type WeeklyOneRmPoint = OneRmPoint & { weekStart: string }

function startOfWeek(dateString: string): string {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const weekday = date.getUTCDay()
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday
  date.setUTCDate(date.getUTCDate() + mondayOffset)
  return date.toISOString().slice(0, 10)
}

function dayKey(dateString: string): string {
  return dateString.slice(0, 10)
}

function localTodayKey(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function localCurrentWeekStartKey(): string {
  const now = new Date()
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const day = d.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setUTCDate(d.getUTCDate() + diff)
  return d.toISOString().slice(0, 10)
}

function formatDayLabel(dateKey: string): string {
  return `${dateKey.slice(8, 10)}/${dateKey.slice(5, 7)}`
}

function addDays(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function enumerateDayKeys(start: string, end: string): string[] {
  const keys: string[] = []
  let current = start
  for (let i = 0; i < 370 && current <= end; i += 1) {
    keys.push(current)
    current = addDays(current, 1)
  }
  return keys
}

function enumerateWeekKeys(start: string, end: string): string[] {
  const keys: string[] = []
  let current = start
  for (let i = 0; i < 120 && current <= end; i += 1) {
    keys.push(current)
    current = addDays(current, 7)
  }
  return keys
}

const MAX_DAY_POINTS = 7
const MAX_WEEK_POINTS = 4

function buildMap(
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  userId: number,
  period: Period,
): Map<number, OneRmPoint[]> {
  const ownSessions = sessions.filter((session) => session.user_id === userId)
  const sessionById = new Map(ownSessions.map((session) => [session.id, session]))
  const buckets = new Map<number, Map<string, { sum: number; count: number }>>()
  const getKey = period === 'day' ? dayKey : startOfWeek

  for (const set of sets) {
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
    const end = period === 'day' ? localTodayKey() : localCurrentWeekStartKey()
    const maxPoints = period === 'day' ? MAX_DAY_POINTS : MAX_WEEK_POINTS
    const start = period === 'day' ? addDays(end, -(maxPoints - 1)) : addDays(end, -7 * (maxPoints - 1))
    const allKeys = period === 'day' ? enumerateDayKeys(start, end) : enumerateWeekKeys(start, end)
    const windowKeys = allKeys.slice(-maxPoints)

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
