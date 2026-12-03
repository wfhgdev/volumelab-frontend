import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Workout } from '../src/types/catalog.ts'
import type { WorkoutSet } from '../src/types/training.ts'
import {
  createDraftSetRow,
  groupSetsByExercise,
  validateSetRow,
} from '../src/utils/activeSession.ts'

const dynamicWorkout: Workout = {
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

const isometricWorkout: Workout = {
  id: 2,
  name: 'Plancha',
  description: null,
  type: 'ISOMETRICO',
  is_bodyweight: true,
  allow_positive_ballast: true,
  allow_negative_ballast: false,
  public: true,
  state: true,
  created_by: 1,
}

test('validateSetRow defaults rir to 0 for new dynamic sets', () => {
  const row = {
    ...createDraftSetRow(dynamicWorkout.id, 1, 1),
    weightInput: '80',
    metricInput: '8',
  }

  const result = validateSetRow(row, dynamicWorkout)
  assert.equal(result.isValid, true)
  assert.deepEqual(result.payload, {
    added_weight_kg: 80,
    reps: 8,
    duration_second: null,
    rir: 0,
  })
})

test('validateSetRow sends rir null for new isometric sets', () => {
  const row = {
    ...createDraftSetRow(isometricWorkout.id, 2, 1),
    weightInput: '0',
    metricInput: '45',
  }

  const result = validateSetRow(row, isometricWorkout)
  assert.equal(result.isValid, true)
  assert.deepEqual(result.payload, {
    added_weight_kg: 0,
    reps: null,
    duration_second: 45,
    rir: null,
  })
})

test('validateSetRow preserves existing savedRir when editing a saved dynamic set', () => {
  const existingSet: WorkoutSet = {
    id: 50,
    session_id: 10,
    exercise_id: dynamicWorkout.id,
    exercise_order: 1,
    set_number: 1,
    added_weight_kg: '80.00',
    reps: 8,
    duration_second: null,
    rir: 2,
    note: null,
    effective_weight_kg: '80.00',
    one_rm_kg: '101.33',
    one_rm_percentage: '78.95',
    volume_load: '640.00',
    completed: true,
  }

  const groups = groupSetsByExercise(
    [existingSet],
    new Map([[dynamicWorkout.id, dynamicWorkout]]),
  )
  assert.equal(groups.length, 1)
  assert.equal(groups[0].sets[0].savedRir, 2)

  const editedRow = {
    ...groups[0].sets[0],
    weightInput: '82.5',
    metricInput: '6',
  }
  const result = validateSetRow(editedRow, dynamicWorkout)
  assert.equal(result.isValid, true)
  assert.deepEqual(result.payload, {
    added_weight_kg: 82.5,
    reps: 6,
    duration_second: null,
    rir: 2,
  })
})
