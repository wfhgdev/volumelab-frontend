import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_SESSION_TITLE,
  filterSessions,
  getSessionTitle,
  sortSessionsByDateDesc,
} from '../src/utils/sessionList.ts'
import type { WorkoutSession } from '../src/types/training.ts'

function buildSession(
  overrides: Partial<WorkoutSession> & Pick<WorkoutSession, 'id'>,
): WorkoutSession {
  return {
    id: overrides.id,
    user_id: overrides.user_id ?? 1,
    week_id: overrides.week_id ?? null,
    title: overrides.title ?? null,
    session_date: overrides.session_date ?? '2026-01-01',
    current_bodyweight_kg: overrides.current_bodyweight_kg ?? null,
    observation: overrides.observation ?? null,
    created_at: overrides.created_at ?? '2026-01-01T00:00:00',
    closed_at: overrides.closed_at ?? null,
    public: overrides.public ?? false,
    status: overrides.status ?? 'ABIERTO',
  }
}

test('getSessionTitle trims titles and falls back when empty', () => {
  assert.equal(getSessionTitle({ title: '  Piernas  ' }), 'Piernas')
  assert.equal(getSessionTitle({ title: null }), DEFAULT_SESSION_TITLE)
  assert.equal(getSessionTitle({ title: '   ' }), DEFAULT_SESSION_TITLE)
})

test('sortSessionsByDateDesc orders by date desc, then id desc, without mutating input', () => {
  const input = [
    buildSession({ id: 1, session_date: '2026-01-01' }),
    buildSession({ id: 3, session_date: '2026-02-01' }),
    buildSession({ id: 2, session_date: '2026-02-01' }),
    buildSession({ id: 4, session_date: '2025-12-31' }),
  ]
  const originalOrder = input.map((session) => session.id)

  const sorted = sortSessionsByDateDesc(input)

  assert.deepEqual(
    sorted.map((session) => session.id),
    [3, 2, 1, 4],
  )
  assert.deepEqual(
    input.map((session) => session.id),
    originalOrder,
  )
})

test('filterSessions separates private and public sessions', () => {
  const sessions = [
    buildSession({ id: 1, public: false }),
    buildSession({ id: 2, public: true }),
    buildSession({ id: 3, public: false }),
  ]

  assert.deepEqual(
    filterSessions(sessions, 'private', '').map((session) => session.id),
    [1, 3],
  )
  assert.deepEqual(
    filterSessions(sessions, 'public', '').map((session) => session.id),
    [2],
  )
})

test('filterSessions matches titles ignoring accents, case and fallback title', () => {
  const sessions = [
    buildSession({ id: 1, title: 'Tríceps en polea' }),
    buildSession({ id: 2, title: 'Press de banca' }),
    buildSession({ id: 3, title: null }),
  ]

  assert.deepEqual(
    filterSessions(sessions, 'private', 'TRICEPS').map((session) => session.id),
    [1],
  )
  assert.deepEqual(
    filterSessions(sessions, 'private', '  sesion  ').map((session) => session.id),
    [3],
  )
  assert.deepEqual(
    filterSessions(sessions, 'private', 'no existe').map((session) => session.id),
    [],
  )
})
