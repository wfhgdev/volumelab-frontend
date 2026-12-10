import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getActiveNavigationPath, navigationItems } from '../src/utils/navigation.ts'
import { PATHS } from '../src/routes/paths.ts'

test('menu sections keep their order and use distinct destinations', () => {
  assert.deepEqual(navigationItems.map((item) => item.label), [
    'Inicio', 'Mesociclos', 'Semanas', 'Sesiones', 'Progreso', 'Catálogo', 'Mi cuenta', 'Acerca de',
  ])
  assert.equal(new Set(navigationItems.map((item) => item.to)).size, navigationItems.length)
  assert.notEqual(PATHS.PLANNING, PATHS.TRAINING_WEEKS)
})

test('each section and nested route has exactly one active navigation destination', () => {
  for (const item of navigationItems) {
    assert.equal(getActiveNavigationPath(item.to), item.to)
    assert.equal(getActiveNavigationPath(`${item.to}/details`), item.to)
  }
})

test('exercise creation and details highlight Catalog without matching unrelated prefixes', () => {
  assert.equal(getActiveNavigationPath(PATHS.CREATE_EXERCISE), PATHS.CATALOG)
  assert.equal(getActiveNavigationPath('/exercise-detail/42'), PATHS.CATALOG)
  assert.equal(getActiveNavigationPath('/catalogue'), undefined)
  assert.equal(getActiveNavigationPath(PATHS.LOGIN), undefined)
})
