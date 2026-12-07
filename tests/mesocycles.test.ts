import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Mesocycle, TrainingWeek, WorkoutSession, WorkoutSet } from '../src/types/training.ts'
import { filterMesocycles, selectMesocycleWeek, summarizeMesocycleSessions, validateMesocycle } from '../src/utils/mesocycles.ts'
import { collectPages } from '../src/services/pagination.ts'

const mesocycle: Mesocycle = { id: 1, user_id: 7, name: 'Fuerza básica', start_date: '2026-12-01', end_date: '2026-12-31', status: 'ACTIVO' }
const draft = { name: '  Fuerza  ', startDate: '2026-12-01', endDate: '2026-12-31', status: 'PLANIFICADO' }
const weeks: TrainingWeek[] = [
  { id: 2, mesocycle_id: 1, week_order: 2, start_date: '2026-12-08', end_date: '2026-12-14' },
  { id: 1, mesocycle_id: 1, week_order: 1, start_date: '2026-12-01', end_date: '2026-12-07' },
]

test('mesocycle creation trims names and preserves explicit backend status', () => {
  assert.deepEqual(validateMesocycle(draft).payload, { name: 'Fuerza', start_date: '2026-12-01', end_date: '2026-12-31', status: 'PLANIFICADO' })
  assert.ok(validateMesocycle({ ...draft, endDate: draft.startDate }).payload)
})

test('mesocycle validation rejects blank or oversized names, impossible dates, reversed dates and unknown statuses', () => {
  for (const change of [{ name: '  ' }, { name: 'a'.repeat(201) }, { startDate: '2026-02-30' }, { endDate: 'invalid' }, { endDate: '2026-11-30' }, { status: 'OTHER' }]) {
    assert.equal(validateMesocycle({ ...draft, ...change }).payload, null)
  }
})

test('search ignores accents and case while preserving shared status ordering', () => {
  assert.deepEqual(filterMesocycles([mesocycle], ' BASICA '), [mesocycle])
  assert.deepEqual(filterMesocycles([mesocycle], '2026-12'), [mesocycle])
  assert.deepEqual(filterMesocycles([mesocycle], 'hipertrofia'), [])
  assert.equal(filterMesocycles([{ ...mesocycle, id: 2, status: 'FINALIZADO' }, mesocycle], '')[0].id, 1)
})

test('week selection respects user selection, inclusive current dates and deterministic fallback', () => {
  assert.equal(selectMesocycleWeek(weeks, null, '2026-12-07')?.id, 1)
  assert.equal(selectMesocycleWeek(weeks, null, '2026-12-08')?.id, 2)
  assert.equal(selectMesocycleWeek(weeks, 1, '2026-12-08')?.id, 1)
  assert.equal(selectMesocycleWeek(weeks, 99, '2027-01-01')?.id, 1)
  assert.equal(selectMesocycleWeek([], null, '2026-12-07'), null)
})

test('weekly summaries exclude foreign sessions and count exercises separately from sets', () => {
  const sessions = [
    { id: 10, user_id: 7, week_id: 2, session_date: '2026-12-10' },
    { id: 11, user_id: 8, week_id: 2, session_date: '2026-12-08' },
    { id: 12, user_id: 7, week_id: 1, session_date: '2026-12-08' },
    { id: 13, user_id: 7, week_id: 2, session_date: '2026-12-09' },
  ] as WorkoutSession[]
  const sets = [
    { session_id: 10, exercise_id: 1, completed: true },
    { session_id: 10, exercise_id: 1, completed: false },
    { session_id: 10, exercise_id: 2, completed: true },
    { session_id: 11, exercise_id: 9, completed: true },
  ] as WorkoutSet[]
  const result = summarizeMesocycleSessions(sessions, sets, 7, 2)
  assert.deepEqual(result.map((entry) => entry.session.id), [13, 10])
  assert.deepEqual(result.map(({ exerciseCount, totalSets, completedSets }) => ({ exerciseCount, totalSets, completedSets })), [
    { exerciseCount: 0, totalSets: 0, completedSets: 0 }, { exerciseCount: 2, totalSets: 3, completedSets: 2 },
  ])
})

test('pagination includes records after page 500 and requests the final empty page on an exact boundary', async () => {
  for (const count of [0, 500, 501]) {
    const data = Array.from({ length: count }, (_, index) => index)
    const skips: number[] = []
    const signal = new AbortController().signal
    const result = await collectPages(async ({ skip, limit }, options) => {
      assert.equal(options.signal, signal)
      skips.push(skip)
      return data.slice(skip, skip + limit)
    }, signal)
    assert.deepEqual(result, data)
    assert.deepEqual(skips, count >= 500 ? [0, 500] : [0])
  }
})

test('pagination stops immediately when canceled and propagates partial-page failures', async () => {
  const controller = new AbortController()
  let calls = 0
  await assert.rejects(collectPages(async () => { calls++; controller.abort(); return Array(500).fill(1) }, controller.signal), { name: 'AbortError' })
  assert.equal(calls, 1)
  await assert.rejects(collectPages(async ({ skip }) => { if (skip) throw new Error('offline'); return Array(500).fill(1) }, new AbortController().signal), /offline/)
})
