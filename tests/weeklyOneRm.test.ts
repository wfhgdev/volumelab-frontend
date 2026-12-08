import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildDailyOneRmByExercise,
  buildWeeklyOneRmByExercise,
} from '../src/utils/weeklyOneRm.ts'
import { addDays, localTodayKey } from '../src/utils/periods.ts'
import type { WorkoutSession, WorkoutSet } from '../src/services/progressService.ts'

type SessionOverrides = Partial<WorkoutSession> & Pick<WorkoutSession, 'id'>

function buildSession(overrides: SessionOverrides): WorkoutSession {
  const sessionDate = overrides.session_date ?? localTodayKey()
  return {
    id: overrides.id,
    user_id: overrides.user_id ?? 1,
    week_id: overrides.week_id ?? null,
    title: overrides.title ?? null,
    session_date: sessionDate,
    current_bodyweight_kg: overrides.current_bodyweight_kg ?? null,
    observation: overrides.observation ?? null,
    created_at: overrides.created_at ?? `${sessionDate}T10:00:00`,
    closed_at: overrides.closed_at ?? null,
    public: overrides.public ?? false,
    status: overrides.status ?? 'ABIERTO',
  }
}

type SetOverrides = Partial<WorkoutSet> &
  Pick<WorkoutSet, 'id' | 'session_id' | 'exercise_id'>

function buildSet(overrides: SetOverrides): WorkoutSet {
  return {
    id: overrides.id,
    session_id: overrides.session_id,
    exercise_id: overrides.exercise_id,
    exercise_order: overrides.exercise_order ?? 1,
    set_number: overrides.set_number ?? 1,
    added_weight_kg: overrides.added_weight_kg ?? null,
    reps: overrides.reps ?? null,
    duration_second: overrides.duration_second ?? null,
    rir: overrides.rir ?? null,
    note: overrides.note ?? null,
    effective_weight_kg: overrides.effective_weight_kg ?? null,
    one_rm_kg: overrides.one_rm_kg ?? null,
    one_rm_percentage: overrides.one_rm_percentage ?? null,
    volume_load: overrides.volume_load ?? null,
    completed: overrides.completed ?? true,
  }
}

test('daily 1RM averages completed sets for the same day and keeps previous days', () => {
  const today = localTodayKey()
  const yesterday = addDays(today, -1)
  const sessions = [
    buildSession({ id: 1, session_date: today }),
    buildSession({ id: 2, session_date: yesterday }),
  ]
  const sets = [
    buildSet({ id: 1, session_id: 1, exercise_id: 10, one_rm_kg: 100 }),
    buildSet({ id: 2, session_id: 1, exercise_id: 10, one_rm_kg: 80 }),
    buildSet({ id: 3, session_id: 2, exercise_id: 10, one_rm_kg: 70 }),
  ]

  const data = buildDailyOneRmByExercise(sessions, sets, 1)
  const points = data.get(10)

  assert.ok(points)
  assert.equal(points.length, 7)
  assert.equal(points.find((point) => point.key === today)?.value, 90)
  assert.equal(points.find((point) => point.key === yesterday)?.value, 70)
})

test('weekly 1RM averages values inside the current week', () => {
  const today = localTodayKey()
  const sessions = [buildSession({ id: 1, session_date: today })]
  const sets = [
    buildSet({ id: 1, session_id: 1, exercise_id: 10, one_rm_kg: 100 }),
    buildSet({ id: 2, session_id: 1, exercise_id: 10, one_rm_kg: 80 }),
  ]

  const points = buildWeeklyOneRmByExercise(sessions, sets, 1).get(10)

  assert.ok(points)
  assert.equal(points.length, 4)
  assert.equal(points[points.length - 1].value, 90)
})

test('1RM only counts completed sets and ignores other users or invalid values', () => {
  const today = localTodayKey()
  const sessions = [
    buildSession({ id: 1, session_date: today }),
    buildSession({ id: 2, session_date: today, user_id: 2 }),
  ]
  const sets = [
    buildSet({ id: 1, session_id: 1, exercise_id: 10, one_rm_kg: 200, completed: false }),
    buildSet({ id: 2, session_id: 1, exercise_id: 10, one_rm_kg: 90 }),
    buildSet({ id: 3, session_id: 2, exercise_id: 10, one_rm_kg: 999 }),
    buildSet({ id: 4, session_id: 1, exercise_id: 10, one_rm_kg: 0 }),
  ]

  const points = buildDailyOneRmByExercise(sessions, sets, 1).get(10)

  assert.ok(points)
  assert.equal(points.find((point) => point.key === today)?.value, 90)

  const onlyIncomplete = buildDailyOneRmByExercise(
    sessions,
    [buildSet({ id: 5, session_id: 1, exercise_id: 10, one_rm_kg: 200, completed: false })],
    1,
  )
  assert.equal(onlyIncomplete.has(10), false)
})
