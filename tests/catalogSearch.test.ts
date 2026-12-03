import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  filterPublicSessionsByQuery,
  filterWorkoutsByQuery,
  normalizeSearchText,
} from '../src/utils/catalogSearch.ts'

test('normalizeSearchText strips accents, case and outer whitespace', () => {
  assert.equal(normalizeSearchText('  Tríceps en Polea  '), 'triceps en polea')
})

test('filterWorkoutsByQuery matches exercise name and description ignoring accents', () => {
  const workouts = [
    { id: 1, name: 'Press de banca', description: 'Barra plana para pectoral' },
    { id: 2, name: 'Dominadas pronas', description: 'Agarre ancho en barra' },
    { id: 3, name: 'Extensión de tríceps', description: null },
  ]

  assert.deepEqual(
    filterWorkoutsByQuery(workouts, '').map((workout) => workout.id),
    [1, 2, 3],
  )
  assert.deepEqual(
    filterWorkoutsByQuery(workouts, 'TRICEPS').map((workout) => workout.id),
    [3],
  )
  assert.deepEqual(
    filterWorkoutsByQuery(workouts, 'pectoral').map((workout) => workout.id),
    [1],
  )
  assert.deepEqual(filterWorkoutsByQuery(workouts, 'sentadilla'), [])
})

test('filterPublicSessionsByQuery matches title, observation and untitled fallback', () => {
  const sessions = [
    { id: 10, title: 'Sesión de Empuje', observation: 'Enfoque en hipertrofia' },
    { id: 11, title: null, observation: 'Pierna pesada' },
    { id: 12, title: 'Tirón básico', observation: null },
  ]

  assert.deepEqual(
    filterPublicSessionsByQuery(sessions, 'sesion de empuje').map((session) => session.id),
    [10],
  )
  assert.deepEqual(
    filterPublicSessionsByQuery(sessions, 'sin titulo').map((session) => session.id),
    [11],
  )
  assert.deepEqual(
    filterPublicSessionsByQuery(sessions, 'hipertrofia').map((session) => session.id),
    [10],
  )
})
