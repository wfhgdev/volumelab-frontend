import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Mesocycle, TrainingWeek } from '../src/types/training.ts'
import {
  filterTrainingWeeks,
  getNextWeekOrder,
  getWeekStatusLabel,
  isWeekOutsideMesocycle,
  sortTrainingWeeks,
  validateTrainingWeekForm,
} from '../src/utils/trainingWeeks.ts'

const MESOCYCLES: Mesocycle[] = [
  {
    id: 1,
    user_id: 7,
    name: 'Hipertrofia',
    start_date: '2026-01-01',
    end_date: '2026-01-31',
    status: 'PLANIFICADO',
  },
  {
    id: 2,
    user_id: 7,
    name: 'Fuerza Base',
    start_date: '2026-02-01',
    end_date: '2026-02-28',
    status: 'ACTIVO',
  },
]

const WEEKS: TrainingWeek[] = [
  { id: 10, mesocycle_id: 1, week_order: 2, start_date: '2026-01-08', end_date: '2026-01-14' },
  { id: 11, mesocycle_id: 2, week_order: 1, start_date: '2026-02-01', end_date: '2026-02-07' },
  { id: 12, mesocycle_id: 1, week_order: 1, start_date: '2026-01-01', end_date: '2026-01-07' },
]

test('sortTrainingWeeks orders by active mesocycle first and then by week_order', () => {
  const sorted = sortTrainingWeeks(WEEKS, MESOCYCLES)
  assert.deepEqual(
    sorted.map((week) => week.id),
    [11, 12, 10],
  )
})

test('filterTrainingWeeks filters by mesocycle and accent-insensitive text query', () => {
  const byId = new Map(MESOCYCLES.map((item) => [item.id, item]))
  assert.deepEqual(
    filterTrainingWeeks(WEEKS, byId, 1, '').map((week) => week.id),
    [10, 12],
  )
  assert.deepEqual(
    filterTrainingWeeks(WEEKS, byId, null, 'fuerza').map((week) => week.id),
    [11],
  )
  assert.deepEqual(
    filterTrainingWeeks(WEEKS, byId, null, 'semana 2').map((week) => week.id),
    [10],
  )
})

test('getNextWeekOrder returns next sequential order per mesocycle', () => {
  assert.equal(getNextWeekOrder(WEEKS, 1), 3)
  assert.equal(getNextWeekOrder(WEEKS, 2), 2)
  assert.equal(getNextWeekOrder(WEEKS, 99), 1)
})

test('getWeekStatusLabel classifies past, current and upcoming weeks', () => {
  const week = WEEKS[1]
  assert.equal(getWeekStatusLabel(week, '2026-01-31'), 'Próxima')
  assert.equal(getWeekStatusLabel(week, '2026-02-04'), 'En curso')
  assert.equal(getWeekStatusLabel(week, '2026-02-08'), 'Finalizada')
})

test('validateTrainingWeekForm validates mesocycle, positive order and date range', () => {
  const invalid = validateTrainingWeekForm({
    mesocycleId: '',
    weekOrder: '0',
    startDate: '2026-02-10',
    endDate: '2026-02-05',
  })
  assert.equal(invalid.isValid, false)
  assert.ok(invalid.errors.mesocycleId)
  assert.ok(invalid.errors.weekOrder)
  assert.ok(invalid.errors.endDate)

  const valid = validateTrainingWeekForm({
    mesocycleId: '2',
    weekOrder: '3',
    startDate: '2026-02-01',
    endDate: '2026-02-07',
  })
  assert.equal(valid.isValid, true)
  assert.equal(valid.parsedMesocycleId, 2)
  assert.equal(valid.parsedWeekOrder, 3)
})

test('isWeekOutsideMesocycle detects dates outside mesocycle bounds', () => {
  assert.equal(isWeekOutsideMesocycle('2026-02-01', '2026-02-07', MESOCYCLES[1]), false)
  assert.equal(isWeekOutsideMesocycle('2026-01-31', '2026-02-07', MESOCYCLES[1]), true)
})
