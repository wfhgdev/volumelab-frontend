import type { MuscleGroup, MuscleWorkout } from '@/types/catalog'

export type Period = 'day' | 'week'

type SessionLike = { id: number; user_id: number; session_date: string }
type SetLike = {
  session_id: number
  exercise_id: number
  completed: boolean
  reps?: number | null
  duration_second?: number | null
}

export type WeeklyPoint = { label: string; value: number }

type SessionInfo = { userId: number; dateKey: string; dayKey: string }

const MAX_DAY_POINTS = 7
const MAX_WEEK_POINTS = 4

function toUtcWeekStartFromString(dateString: string): string {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number)
  const d = new Date(Date.UTC(year, month - 1, day))
  const weekday = d.getUTCDay()
  const diff = weekday === 0 ? -6 : 1 - weekday
  d.setUTCDate(d.getUTCDate() + diff)
  return d.toISOString().slice(0, 10)
}

function dayKeyFromString(dateString: string): string {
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
  // YYYY-MM-DD -> DD/MM
  return `${dateKey.slice(8, 10)}/${dateKey.slice(5, 7)}`
}

function buildSessionMap(
  sessions: ReadonlyArray<SessionLike>,
  userId: number,
  period: Period,
): Map<number, SessionInfo> {
  const map = new Map<number, SessionInfo>()
  for (const s of sessions) {
    if (s.user_id !== userId) continue
    const dateStr = dayKeyFromString(s.session_date)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue
    map.set(s.id, {
      userId: s.user_id,
      dateKey: period === 'day' ? dateStr : toUtcWeekStartFromString(dateStr),
      dayKey: dateStr,
    })
  }
  return map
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

function buildExerciseMap(
  sessions: ReadonlyArray<SessionLike>,
  sets: ReadonlyArray<SetLike>,
  userId: number,
  period: Period,
  getValue: (set: SetLike) => number,
): Map<number, WeeklyPoint[]> {
  const sessionMap = buildSessionMap(sessions, userId, period)
  const buckets = new Map<number, Map<string, number>>()

  for (const set of sets) {
    if (!set.completed) continue
    const session = sessionMap.get(set.session_id)
    if (!session) continue
    const value = getValue(set)
    if (!Number.isFinite(value) || value <= 0) continue
    let byDate = buckets.get(set.exercise_id)
    if (!byDate) {
      byDate = new Map<string, number>()
      buckets.set(set.exercise_id, byDate)
    }
    byDate.set(session.dateKey, (byDate.get(session.dateKey) ?? 0) + value)
  }

  const result = new Map<number, WeeklyPoint[]>()
  for (const [exerciseId, byDate] of buckets) {
    const sortedKeys = [...byDate.keys()].sort((a, b) => a.localeCompare(b))
    if (sortedKeys.length === 0) continue
    const end = period === 'day' ? localTodayKey() : localCurrentWeekStartKey()
    const maxPoints = period === 'day' ? MAX_DAY_POINTS : MAX_WEEK_POINTS
    const start =
      period === 'day'
        ? addDays(end, -(maxPoints - 1))
        : addDays(end, -7 * (maxPoints - 1))
    const allKeys = period === 'day' ? enumerateDayKeys(start, end) : enumerateWeekKeys(start, end)
    const windowKeys = allKeys.slice(-maxPoints)
    result.set(
      exerciseId,
      windowKeys.map((key) => ({
        label: formatDayLabel(key),
        value: byDate.get(key) ?? 0,
      })),
    )
  }
  return result
}

export function buildSetsByExercise(
  sessions: ReadonlyArray<SessionLike>,
  sets: ReadonlyArray<SetLike>,
  userId: number,
  period: Period,
): Map<number, WeeklyPoint[]> {
  return buildExerciseMap(sessions, sets, userId, period, () => 1)
}

export function buildRepsByExercise(
  sessions: ReadonlyArray<SessionLike>,
  sets: ReadonlyArray<SetLike>,
  userId: number,
  period: Period,
): Map<number, WeeklyPoint[]> {
  return buildExerciseMap(sessions, sets, userId, period, (set) => {
    const reps = set.reps
    return typeof reps === 'number' && Number.isFinite(reps) ? reps : 0
  })
}

export function buildDurationByExercise(
  sessions: ReadonlyArray<SessionLike>,
  sets: ReadonlyArray<SetLike>,
  userId: number,
  period: Period,
): Map<number, WeeklyPoint[]> {
  return buildExerciseMap(sessions, sets, userId, period, (set) => {
    const seconds = set.duration_second
    return typeof seconds === 'number' && Number.isFinite(seconds) ? seconds : 0
  })
}

// Backward-compatible names used previously
export function buildWeeklySetsByExercise(sessions: ReadonlyArray<SessionLike>, sets: ReadonlyArray<SetLike>, userId: number) {
  return buildSetsByExercise(sessions, sets, userId, 'week')
}
export function buildWeeklyRepsByExercise(sessions: ReadonlyArray<SessionLike>, sets: ReadonlyArray<SetLike>, userId: number) {
  return buildRepsByExercise(sessions, sets, userId, 'week')
}
export function buildWeeklyDurationByExercise(sessions: ReadonlyArray<SessionLike>, sets: ReadonlyArray<SetLike>, userId: number) {
  return buildDurationByExercise(sessions, sets, userId, 'week')
}

export function getMusclePeriodRange(period: Period): { start: string; end: string; label: string } {
  const end = localTodayKey()
  if (period === 'day') {
    return { start: end, end, label: `Hoy (${formatDayLabel(end)})` }
  }
  const start = addDays(end, -6) // last 7 days including today
  return { start, end, label: `Del ${formatDayLabel(start)} al ${formatDayLabel(end)}` }
}

export function buildMuscleGroupSets(
  sessions: ReadonlyArray<SessionLike>,
  sets: ReadonlyArray<SetLike>,
  userId: number,
  muscleWorkouts: ReadonlyArray<MuscleWorkout>,
  muscleGroups: ReadonlyArray<MuscleGroup>,
  period: Period = 'week',
): Array<{ muscle: string; sets: number }> {
  const sessionMap = buildSessionMap(sessions, userId, 'day')
  const groupNameById = new Map<number, string>()
  for (const g of muscleGroups) groupNameById.set(g.id, g.name)

  const groupIdsByWorkout = new Map<number, number[]>()
  for (const mw of muscleWorkouts) {
    const list = groupIdsByWorkout.get(mw.workout_id) ?? []
    list.push(mw.muscle_group_id)
    groupIdsByWorkout.set(mw.workout_id, list)
  }
  const primaryByWorkout = new Map<number, number[]>()
  for (const mw of muscleWorkouts) {
    if (mw.muscle_role !== 'PRIMARIO') continue
    const list = primaryByWorkout.get(mw.workout_id) ?? []
    list.push(mw.muscle_group_id)
    primaryByWorkout.set(mw.workout_id, list)
  }

  const { start, end } = getMusclePeriodRange(period)
  const counts = new Map<number, number>()
  for (const set of sets) {
    if (!set.completed) continue
    const session = sessionMap.get(set.session_id)
    if (!session) continue
    if (session.dayKey < start || session.dayKey > end) continue
    const primaries = primaryByWorkout.get(set.exercise_id)
    const targetGroups = primaries && primaries.length > 0 ? primaries : (groupIdsByWorkout.get(set.exercise_id) ?? [])
    const unique = new Set(targetGroups)
    for (const gid of unique) {
      counts.set(gid, (counts.get(gid) ?? 0) + 1)
    }
  }

  return [...counts.entries()]
    .map(([gid, count]) => ({ muscle: groupNameById.get(gid) ?? `Grupo ${gid}`, sets: count }))
    .filter((item) => item.sets > 0)
    .sort((a, b) => b.sets - a.sets || a.muscle.localeCompare(b.muscle, 'es'))
    .slice(0, 5)
}
