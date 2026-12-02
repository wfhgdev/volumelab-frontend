import type { WorkoutSession, WorkoutSet } from '@/services/progressService'

export type WeeklyVolumePoint = {
  weekStart: string
  total: number
  dynamic: number
  isometric: number
  sessions: number
}

function startOfWeek(dateString: string): string {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const weekday = date.getUTCDay()
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday
  date.setUTCDate(date.getUTCDate() + mondayOffset)
  return date.toISOString().slice(0, 10)
}

export function buildWeeklyVolume(
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  userId: number,
): WeeklyVolumePoint[] {
  const ownSessions = sessions.filter((session) => session.user_id === userId)
  const sessionById = new Map(ownSessions.map((session) => [session.id, session]))
  const buckets = new Map<string, WeeklyVolumePoint>()
  const sessionsByWeek = new Map<string, Set<number>>()

  for (const set of sets) {
    const session = sessionById.get(set.session_id)
    if (!session) continue

    const volume = set.volume_load ?? 0
    if (!Number.isFinite(volume) || volume <= 0) continue

    const weekStart = startOfWeek(session.session_date)
    let bucket = buckets.get(weekStart)
    if (!bucket) {
      bucket = { weekStart, total: 0, dynamic: 0, isometric: 0, sessions: 0 }
      buckets.set(weekStart, bucket)
    }

    bucket.total += volume
    if (set.duration_second !== null && set.duration_second !== undefined) {
      bucket.isometric += volume
    } else {
      bucket.dynamic += volume
    }

    let weekSessions = sessionsByWeek.get(weekStart)
    if (!weekSessions) {
      weekSessions = new Set<number>()
      sessionsByWeek.set(weekStart, weekSessions)
    }
    weekSessions.add(session.id)
  }

  return [...buckets.values()]
    .map((bucket) => ({
      ...bucket,
      sessions: sessionsByWeek.get(bucket.weekStart)?.size ?? 0,
    }))
    .sort((first, second) => first.weekStart.localeCompare(second.weekStart))
}
