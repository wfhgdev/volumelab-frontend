import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveNextSetPosition } from '../src/utils/activeSession.ts'

test('resolveNextSetPosition starts at order 1 and set 1 for an empty session', () => {
  assert.deepEqual(resolveNextSetPosition([], 42), {
    exerciseOrder: 1,
    setNumber: 1,
    isAdditionalSet: false,
  })
})

test('resolveNextSetPosition appends new exercise after highest order', () => {
  const existingSets = [
    { exercise_id: 10, exercise_order: 1, set_number: 1 },
    { exercise_id: 10, exercise_order: 1, set_number: 2 },
    { exercise_id: 20, exercise_order: 2, set_number: 1 },
  ]

  assert.deepEqual(resolveNextSetPosition(existingSets, 30), {
    exerciseOrder: 3,
    setNumber: 1,
    isAdditionalSet: false,
  })
})

test('resolveNextSetPosition adds next set number keeping existing exercise order', () => {
  const existingSets = [
    { exercise_id: 10, exercise_order: 1, set_number: 1 },
    { exercise_id: 10, exercise_order: 1, set_number: 2 },
    { exercise_id: 20, exercise_order: 2, set_number: 1 },
  ]

  assert.deepEqual(resolveNextSetPosition(existingSets, 10), {
    exerciseOrder: 1,
    setNumber: 3,
    isAdditionalSet: true,
  })
})
