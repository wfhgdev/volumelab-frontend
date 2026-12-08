import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildDurationByExercise,
  buildMuscleGroupSets,
  buildRepsByExercise,
  buildSetsByExercise,
} from '../src/utils/weeklySets.ts'
import { addDays, formatDayLabel, localTodayKey } from '../src/utils/periods.ts'
import type { WorkoutSession, WorkoutSet } from '../src/services/progressService.ts'
import type { MuscleGroup, MuscleWorkout } from '../src/types/catalog.ts'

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

const groups: MuscleGroup[] = [
  { id: 1, name: 'Pecho', description: null, created_by: null },
  { id: 2, name: 'Tríceps', description: null, created_by: null },
]

const muscleWorkouts: MuscleWorkout[] = [
  { workout_id: 10, muscle_group_id: 1, muscle_role: 'PRIMARIO', weighing: 1 },
  { workout_id: 10, muscle_group_id: 2, muscle_role: 'SECUNDARIO', weighing: 0.5 },
]

test('sets, reps and duration only count completed sets and sum by day', () => {
  const today = localTodayKey()
  const yesterday = addDays(today, -1)
  const sessions = [
    buildSession({ id: 1, session_date: today }),
    buildSession({ id: 2, session_date: yesterday }),
  ]
  const sets = [
    buildSet({ id: 1, session_id: 1, exercise_id: 10, reps: 10 }),
    buildSet({ id: 2, session_id: 1, exercise_id: 10, reps: 8 }),
    buildSet({ id: 3, session_id: 1, exercise_id: 10, reps: 100, completed: false }),
    buildSet({ id: 4, session_id: 2, exercise_id: 10, reps: 5 }),
    buildSet({ id: 5, session_id: 1, exercise_id: 11, duration_second: 30 }),
    buildSet({ id: 6, session_id: 1, exercise_id: 11, duration_second: 20 }),
  ]

  const setCounts = buildSetsByExercise(sessions, sets, 1, 'day').get(10)
  const reps = buildRepsByExercise(sessions, sets, 1, 'day').get(10)
  const duration = buildDurationByExercise(sessions, sets, 1, 'week').get(11)

  assert.ok(setCounts)
  assert.equal(setCounts.find((point) => point.label === formatDayLabel(today))?.value, 2)
  assert.ok(reps)
  assert.equal(reps[reps.length - 1].value, 18)
  assert.equal(reps[reps.length - 2].value, 5)
  assert.ok(duration)
  assert.equal(duration[duration.length - 1].value, 50)
})

test('sets and reps ignore sessions from other users', () => {
  const sessions = [
    buildSession({ id: 1, user_id: 1 }),
    buildSession({ id: 2, user_id: 2 }),
  ]
  const sets = [
    buildSet({ id: 1, session_id: 1, exercise_id: 10, reps: 10 }),
    buildSet({ id: 2, session_id: 2, exercise_id: 10, reps: 90 }),
  ]

  const reps = buildRepsByExercise(sessions, sets, 1, 'day').get(10)

  assert.ok(reps)
  assert.equal(reps[reps.length - 1].value, 10)
})

test('muscle group sets use primary muscles and ignore incomplete sets', () => {
  const today = localTodayKey()
  const sessions = [buildSession({ id: 1, session_date: today })]
  const sets = [
    buildSet({ id: 1, session_id: 1, exercise_id: 10 }),
    buildSet({ id: 2, session_id: 1, exercise_id: 10, completed: false }),
  ]

  const result = buildMuscleGroupSets(sessions, sets, 1, muscleWorkouts, groups, 'day')

  assert.deepEqual(result, [{ muscle: 'Pecho', sets: 1 }])
})

test('data outside the visible window is kept as zero-filled points', () => {
  const oldDate = addDays(localTodayKey(), -30)
  const sessions = [buildSession({ id: 1, session_date: oldDate })]
  const sets = [buildSet({ id: 1, session_id: 1, exercise_id: 10, reps: 12 })]

  const reps = buildRepsByExercise(sessions, sets, 1, 'day').get(10)

  assert.ok(reps)
  assert.equal(reps.length, 7)
  assert.equal(
    reps.every((point) => point.value === 0),
    true,
  )
})
