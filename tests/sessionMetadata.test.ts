import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Workout } from '../src/types/catalog.ts'
import type { Mesocycle, TrainingWeek, WorkoutSession } from '../src/types/training.ts'
import { appendExerciseDraftGroup } from '../src/utils/activeSession.ts'
import {
  addPendingExerciseId,
  clearPendingExerciseIds,
  readPendingExerciseIds,
  removePendingExerciseId,
} from '../src/utils/activeSessionStorage.ts'
import {
  buildMesocycleWeekGroups,
  buildSessionMetadataPatch,
  formatWeekOptionLabel,
  isDateWithinWeek,
  sortMesocyclesForPicker,
} from '../src/utils/sessionMetadata.ts'

function withMockSessionStorage(run: (store: Map<string, string>) => void) {
  const store = new Map<string, string>()
  const originalWindow = (globalThis as { window?: unknown }).window

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value)
        },
        removeItem: (key: string) => {
          store.delete(key)
        },
      },
    },
  })

  try {
    run(store)
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window
    } else {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: originalWindow,
      })
    }
  }
}

test('sortMesocyclesForPicker puts ACTIVO first then PLANIFICADO then FINALIZADO', () => {
  const mesocycles: Mesocycle[] = [
    { id: 1, user_id: 1, name: 'Antiguo', start_date: '2026-01-01', end_date: '2026-02-01', status: 'FINALIZADO' },
    { id: 2, user_id: 1, name: 'Futuro', start_date: '2026-05-01', end_date: '2026-06-01', status: 'PLANIFICADO' },
    { id: 3, user_id: 1, name: 'Actual', start_date: '2026-03-01', end_date: '2026-04-01', status: 'ACTIVO' },
  ]

  assert.deepEqual(
    sortMesocyclesForPicker(mesocycles).map((item) => item.id),
    [3, 2, 1],
  )
})

test('buildMesocycleWeekGroups formats group and week labels', () => {
  const mesocycles: Mesocycle[] = [
    { id: 10, user_id: 1, name: 'Fuerza', start_date: '2026-11-01', end_date: '2026-12-01', status: 'ACTIVO' },
  ]
  const week: TrainingWeek = {
    id: 20,
    mesocycle_id: 10,
    week_order: 2,
    start_date: '2026-11-09',
    end_date: '2026-11-15',
  }

  const groups = buildMesocycleWeekGroups(mesocycles, new Map([[10, [week]]]))
  assert.equal(groups.length, 1)
  assert.equal(groups[0].label, 'Fuerza (Activo)')
  assert.equal(formatWeekOptionLabel(groups[0].weeks[0]), 'Sem 2 · 09/11 – 15/11')
})

test('isDateWithinWeek checks local YYYY-MM-DD boundaries cleanly', () => {
  const week = { start_date: '2026-12-01', end_date: '2026-12-07' }
  assert.equal(isDateWithinWeek('2026-12-01', week), true)
  assert.equal(isDateWithinWeek('2026-12-07', week), true)
  assert.equal(isDateWithinWeek('2026-11-30', week), false)
  assert.equal(isDateWithinWeek('2026-12-08', week), false)
})

test('buildSessionMetadataPatch sends only changed fields and converts blank title to null', () => {
  const session: WorkoutSession = {
    id: 5,
    user_id: 1,
    week_id: 10,
    title: 'Empuje',
    session_date: '2026-12-02',
    current_bodyweight_kg: '75.00',
    observation: null,
    created_at: '2026-12-02T10:00:00Z',
    closed_at: null,
    public: false,
    status: 'ABIERTO',
  }

  const unchanged = buildSessionMetadataPatch(session, {
    title: '  Empuje ',
    sessionDate: '2026-12-02',
    weekId: 10,
  })
  assert.equal(unchanged.hasChanges, false)
  assert.deepEqual(unchanged.payload, {})

  const clearedTitleAndWeek = buildSessionMetadataPatch(session, {
    title: '   ',
    sessionDate: '2026-12-03',
    weekId: null,
  })
  assert.equal(clearedTitleAndWeek.hasChanges, true)
  assert.deepEqual(clearedTitleAndWeek.payload, {
    title: null,
    session_date: '2026-12-03',
    week_id: null,
  })
})

test('appendExerciseDraftGroup adds next order once without duplicating existing exercise', () => {
  const workoutA: Workout = {
    id: 1,
    name: 'Press banca',
    description: null,
    type: 'DINAMICO',
    is_bodyweight: false,
    allow_positive_ballast: false,
    allow_negative_ballast: false,
    public: true,
    state: true,
    created_by: 1,
  }
  const workoutB: Workout = { ...workoutA, id: 2, name: 'Plancha', type: 'ISOMETRICO' }

  const initial = appendExerciseDraftGroup([], workoutA)
  assert.equal(initial.length, 1)
  assert.equal(initial[0].exerciseOrder, 1)
  assert.equal(initial[0].sets.length, 1)

  const duplicate = appendExerciseDraftGroup(initial, workoutA)
  assert.equal(duplicate.length, 1)

  const second = appendExerciseDraftGroup(initial, workoutB)
  assert.equal(second.length, 2)
  assert.equal(second[1].exerciseOrder, 2)
})

test('pending exercise storage persists, removes, clears, and survives storage errors', () => {
  withMockSessionStorage(() => {
    addPendingExerciseId(99, 11)
    addPendingExerciseId(99, 22)
    addPendingExerciseId(99, 11)
    assert.deepEqual(readPendingExerciseIds(99), [11, 22])

    removePendingExerciseId(99, 11)
    assert.deepEqual(readPendingExerciseIds(99), [22])

    clearPendingExerciseIds(99)
    assert.deepEqual(readPendingExerciseIds(99), [])
  })

  assert.deepEqual(readPendingExerciseIds(99), [])
})
