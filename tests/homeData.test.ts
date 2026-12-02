import assert from 'node:assert/strict'
import { test } from 'node:test'
import { filterSearchSessions, filterSearchWorkouts, getCurrentWeeks, getLocalDate, getOwnSessions } from '../src/utils/homeData.ts'
import type { CurrentWeek, Workout, WorkoutSession } from '../src/types/home.ts'

const sessions: WorkoutSession[] = [
  { id: 1, user_id: 7, week_id: 2, title: 'Piernas', session_date: '2026-12-01', observation: null, public: false, status: 'CERRADO' },
  { id: 2, user_id: 8, week_id: null, title: 'Espalda', session_date: '2026-12-02', observation: null, public: false, status: 'ABIERTO' },
  { id: 3, user_id: 8, week_id: null, title: 'Sesión de empuje', session_date: '2026-12-02', observation: null, public: true, status: 'CERRADO' },
  { id: 4, user_id: 7, week_id: 2, title: null, session_date: '2026-12-01', observation: null, public: true, status: 'ABIERTO' },
]

test('personal history excludes community sessions and breaks date ties by id', () => {
  assert.deepEqual(getOwnSessions(sessions, 7).map((session) => session.id), [4, 1])
})

test('search categories preserve privacy even when an administrator receives other private sessions', () => {
  assert.deepEqual(filterSearchSessions(sessions, 7, 'private', '').map((session) => session.id), [1])
  assert.deepEqual(filterSearchSessions(sessions, 7, 'public', '').map((session) => session.id), [3, 4])
  assert.deepEqual(filterSearchSessions(sessions, 7, 'all', '').map((session) => session.id), [1, 3, 4])
  assert.deepEqual(filterSearchSessions(sessions, 7, 'workouts', ''), [])
})

test('text search handles accents, case, whitespace and untitled sessions', () => {
  assert.deepEqual(filterSearchSessions(sessions, 7, 'public', ' SESION DE EMPUJE ').map((session) => session.id), [3])
  assert.deepEqual(filterSearchSessions(sessions, 7, 'all', 'entrenamiento').map((session) => session.id), [4])
  assert.deepEqual(filterSearchSessions(sessions, 7, 'all', 'inexistente'), [])
})

test('exercise search excludes inactive exercises and session-only categories', () => {
  const workouts: Workout[] = [
    { id: 1, name: 'Flexión', description: null, type: 'DINAMICO', public: true, state: true },
    { id: 2, name: 'Flexión antigua', description: null, type: 'DINAMICO', public: true, state: false },
  ]
  assert.deepEqual(filterSearchWorkouts(workouts, 'workouts', 'flexion').map((workout) => workout.id), [1])
  assert.deepEqual(filterSearchWorkouts(workouts, 'private', ''), [])
})

test('current week includes both date boundaries and handles gaps and overlapping plans', () => {
  const week: CurrentWeek = { id: 1, mesocycle_id: 1, week_order: 2, start_date: '2026-11-30', end_date: '2026-12-06', mesocycleName: 'Fuerza' }
  assert.equal(getCurrentWeeks([week], '2026-11-30').length, 1)
  assert.equal(getCurrentWeeks([week], '2026-12-06').length, 1)
  assert.equal(getCurrentWeeks([week], '2026-12-07').length, 0)
  assert.equal(getCurrentWeeks([week, { ...week, id: 2 }], '2026-12-02').length, 2)
  assert.deepEqual(getCurrentWeeks([], '2026-12-02'), [])
})

test('calendar date uses local fields without shifting the training day through UTC', () => {
  assert.equal(getLocalDate(new Date(2026, 11, 2, 0, 5)), '2026-12-02')
})
