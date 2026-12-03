import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canDeleteExercise } from '../src/utils/exerciseDetail.ts'

test('canDeleteExercise allows owner CLIENTE on active workout', () => {
  assert.equal(
    canDeleteExercise(
      { state: true, created_by: 7 },
      { id: 7, role: 'CLIENTE' },
    ),
    true,
  )
})

test('canDeleteExercise denies non-owner CLIENTE', () => {
  assert.equal(
    canDeleteExercise(
      { state: true, created_by: 9 },
      { id: 7, role: 'CLIENTE' },
    ),
    false,
  )
})

test('canDeleteExercise allows ADMIN on any active workout', () => {
  assert.equal(
    canDeleteExercise(
      { state: true, created_by: 9 },
      { id: 1, role: 'ADMIN' },
    ),
    true,
  )
})

test('canDeleteExercise returns false when workout is already deactivated', () => {
  assert.equal(
    canDeleteExercise(
      { state: false, created_by: 7 },
      { id: 7, role: 'ADMIN' },
    ),
    false,
  )
})
