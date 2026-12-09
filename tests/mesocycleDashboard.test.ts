import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import ts from 'typescript'
import { collectPages } from '../src/services/pagination.ts'
import { sortMesocyclesForPicker } from '../src/utils/sessionMetadata.ts'
import { summarizeMesocycleSessions } from '../src/utils/mesocycles.ts'

import { createServiceTestServer } from './helpers/serviceTestServer.ts'

const require = createRequire(import.meta.url)
type DashboardService = typeof import('../src/services/mesocycleDashboardService.ts')

function loadService(overrides: Record<string, unknown>): DashboardService {
  const source = readFileSync(new URL('../src/services/mesocycleDashboardService.ts', import.meta.url), 'utf8')
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  const loaded = { exports: {} }
  const dependencies = {
    './pagination': { collectPages },
    '@/utils/sessionMetadata': { sortMesocyclesForPicker },
    '@/utils/mesocycles': { summarizeMesocycleSessions },
    './authService': { getCurrentUser: async () => ({ id: 7 }) },
    './mesocycleService': {}, './trainingWeekService': {}, './workoutSessionService': {}, './workoutSetService': {},
    ...overrides,
  }
  new Function('require', 'exports', 'module', output)((name: string) => dependencies[name as keyof typeof dependencies] ?? require(name), loaded.exports, loaded)
  return loaded.exports as DashboardService
}

test('dashboard reads beyond the first page and filters foreign cycles even for an administrator', async () => {
  const records = Array.from({ length: 501 }, (_, id) => ({ id, user_id: id === 500 ? 7 : 8, name: `Cycle ${id}`, status: 'ACTIVO', start_date: '2026-12-01', end_date: '2026-12-31' }))
  const calls: number[] = []
  const service = loadService({ './mesocycleService': { listMesocycles: async ({ user_id, skip, limit }: { user_id: number; skip: number; limit: number }) => {
    assert.equal(user_id, 7)
    calls.push(skip)
    return records.slice(skip, skip + limit)
  } } })
  const result = await service.loadMesocycleDashboard(new AbortController().signal)
  assert.equal(result.userId, 7)
  assert.deepEqual(result.mesocycles.map((mesocycle) => mesocycle.id), [500])
  assert.deepEqual(calls, [0, 500])
})

test('detail loads every week scoped to its mesocycle, without including foreign weeks', async () => {
  const weeks = Array.from({ length: 501 }, (_, index) => ({ id: index + 1, mesocycle_id: index === 0 ? 99 : 1, week_order: 501 - index }))
  const service = loadService({ './trainingWeekService': { listTrainingWeeks: async ({ mesocycle_id, skip, limit }: { mesocycle_id: number; skip: number; limit: number }) => {
    assert.equal(mesocycle_id, 1)
    return weeks.slice(skip, skip + limit)
  } } })
  const result = await service.loadMesocycleWeeks(1, new AbortController().signal)
  assert.equal(result.length, 500)
  assert.equal(result[0].week_order, 1)
  assert.ok(result.every((week) => week.mesocycle_id === 1))
})

test('weekly sessions load all sets and never query the sets of a foreign session', async (context) => {
  const sets = Array.from({ length: 501 }, (_, index) => ({ session_id: 10, exercise_id: index % 2, completed: index < 400 }))
  const setPages: number[] = []
  const { server, api } = await createServiceTestServer()
  context.after(() => server.close())
  const service = await server.ssrLoadModule('/src/services/mesocycleDashboardService.ts') as DashboardService
  api.defaults.adapter = async (config) => {
    const { user_id, week_id, session_id, skip, limit } = config.params
    let data: unknown
    if (config.url === '/workout-sessions/') {
      assert.equal(user_id, 7)
      assert.equal(week_id, 2)
      data = [
        { id: 10, user_id: 7, week_id: 2, session_date: '2026-12-08' },
        { id: 11, user_id: 8, week_id: 2 },
        { id: 12, user_id: 7, week_id: 3 },
      ]
    } else {
      assert.equal(config.url, '/workout-sets/')
      assert.equal(session_id, 10)
      setPages.push(skip)
      data = sets.slice(skip, skip + limit)
    }
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }
  const result = await service.loadMesocycleWeekSessions(7, 2, new AbortController().signal)
  assert.equal(result.length, 1)
  assert.equal(result[0].exerciseCount, 2)
  assert.equal(result[0].totalSets, 501)
  assert.equal(result[0].completedSets, 400)
  assert.deepEqual(setPages, [0, 500])
})
