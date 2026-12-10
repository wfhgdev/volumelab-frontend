import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canEditSession, canEditSessionObservation, canViewSession, createUnavailableSessionWorkout, getSessionContext, getSessionPath, parseSessionId, withSessionContext } from '../src/utils/sessionNavigation.ts'
import { getActiveNavigationPath } from '../src/utils/navigation.ts'
import { PATHS } from '../src/routes/paths.ts'
import type { WorkoutSet } from '../src/types/training.ts'

test('session cards have distinct persistent URLs and activate the Sessions section', () => {
  assert.equal(getSessionPath(17), '/sessions/17')
  assert.notEqual(getSessionPath(17), getSessionPath(18))
  assert.equal(getActiveNavigationPath(getSessionPath(17)), PATHS.ACTIVE_SESSION)
})

test('invalid session URLs cannot fall back to the latest active session', () => {
  assert.equal(parseSessionId('17'), 17)
  for (const value of [undefined, '', '0', '-1', '1.2', '1e2', 'abc', '9007199254740992']) {
    assert.equal(parseSessionId(value), null)
  }
})

test('Catalog and exercise pages preserve the selected session and reject invalid context', () => {
  assert.equal(withSessionContext(PATHS.CATALOG, 42), '/catalog?sessionId=42')
  assert.equal(getSessionContext('?sessionId=42'), 42)
  assert.equal(getSessionContext('?sessionId=invalid'), 0)
  assert.equal(getSessionContext(''), undefined)
  assert.equal(withSessionContext(PATHS.CATALOG, undefined), PATHS.CATALOG)
})

test('only an owner can edit an open session; public visibility grants reading only', () => {
  const ownSession = { user_id: 7, status: 'ABIERTO', public: false }
  assert.equal(canViewSession(ownSession, 7), true)
  assert.equal(canEditSession(ownSession, 7), true)
  assert.equal(canEditSession({ ...ownSession, status: 'CERRADO' }, 7), false)
  assert.equal(canViewSession(ownSession, 8), false)
  assert.equal(canViewSession({ ...ownSession, public: true }, 8), true)
  assert.equal(canEditSession({ ...ownSession, public: true }, 8), false)
  assert.equal(canEditSession(null, 7), false)
  assert.equal(canEditSessionObservation(ownSession, 7), true)
  assert.equal(canEditSessionObservation({ ...ownSession, status: 'CERRADO' }, 7), true)
  assert.equal(canEditSessionObservation({ ...ownSession, public: true }, 8), false)
  assert.equal(canEditSessionObservation(null, 7), false)
})

test('unavailable exercises retain session set metrics without exposing private workout metadata', () => {
  const sets = [{ exercise_id: 12, duration_second: 30 }] as WorkoutSet[]
  const workout = createUnavailableSessionWorkout(12, sets)
  assert.equal(workout.type, 'ISOMETRICO')
  assert.equal(workout.name, 'Ejercicio #12 (no disponible)')
  assert.equal(workout.created_by, null)
  assert.equal(workout.state, false)
})
