import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'
import ts from 'typescript'
import {
  canEditSession,
  canEditSessionObservation,
  canViewSession,
  createUnavailableSessionWorkout,
} from '../src/utils/sessionNavigation.ts'

const require = createRequire(import.meta.url)
type HookResult = ReturnType<typeof import('../src/hooks/useActiveSession.ts').useActiveSession>

function loadSource(path: string, overrides: Record<string, unknown> = {}) {
  const source = readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const loaded = { exports: {} }
  new Function('require', 'exports', 'module', output)(
    (name: string) => overrides[name] ?? require(name), loaded.exports, loaded,
  )
  return loaded.exports as { useActiveSession: (params: { initialSessionId: number; onConsumeLocationState: () => void }) => HookResult }
}

async function openSession({ owner = 7, isPublic = false, closed = false, missingWorkout = false, missingSession = false, id = 42, setCount = 1 } = {}) {
  const slots: unknown[] = []
  const effects: Array<() => void> = []
  let cursor = 0
  const reads: string[] = []
  const writes: string[] = []
  const session = { id, user_id: owner, status: closed ? 'CERRADO' : 'ABIERTO', public: isPublic, week_id: 3, observation: null }
  const workout = { id: 8, name: 'Press', type: 'DINAMICO', is_bodyweight: false, allow_positive_ballast: true, allow_negative_ballast: false, state: true }
  const sets = Array.from({ length: setCount }, (_, index) => ({ id: index + 1, exercise_id: 8, exercise_order: 1, set_number: index + 1, added_weight_kg: '20', reps: 10, duration_second: null, rir: 2, completed: true }))
  const mutation = async () => { writes.push('mutation'); return {} }
  const serviceModules = {
    '@/services/authService': { getCurrentUser: async () => ({ id: 7 }) },
    '@/services/mesocycleService': { getMesocycle: async () => { reads.push('mesocycle'); return { name: 'Fuerza' } } },
    '@/services/trainingWeekService': { getTrainingWeek: async () => { reads.push('week'); return { week_order: 1, mesocycle_id: 1 } } },
    '@/services/weightHistoryService': { listWeightHistory: async () => [] },
    '@/services/serviceHelper': { getErrorStatus: (error: { status?: number }) => error.status, isRequestCanceled: () => false },
    '@/services/workoutService': { getWorkout: async () => { if (missingWorkout) throw { status: 404 }; return workout } },
    '@/services/workoutSessionService': {
      getWorkoutSession: async (requestedId: number) => { reads.push(`session:${requestedId}`); if (missingSession) throw { status: 404 }; return session },
      findLatestOpenSession: async () => { reads.push('latest-open'); return null },
      createWorkoutSession: mutation, updateWorkoutSession: mutation,
    },
    '@/services/workoutSetService': {
      listSessionSets: async (sessionId: number) => {
        assert.equal(sessionId, id)
        return sets
      },
      createWorkoutSet: mutation, deleteWorkoutSet: mutation, updateWorkoutSet: mutation,
    },
  }
  const hooks = {
    useState(initial: unknown) {
      const position = cursor++
      if (!(position in slots)) slots[position] = initial
      return [slots[position], (next: unknown) => { slots[position] = typeof next === 'function' ? next(slots[position]) : next }]
    },
    useRef(initial: unknown) {
      const position = cursor++
      if (!(position in slots)) slots[position] = { current: initial }
      return slots[position]
    },
    useCallback: (callback: unknown) => callback,
    useMemo: (callback: () => unknown) => callback(),
    useEffect: (callback: () => void) => effects.push(callback),
  }
  const activeSessionUtils = loadSource('utils/activeSession.ts')
  const activeSessionStorage = loadSource('utils/activeSessionStorage.ts')
  const setPersistence = loadSource('utils/setPersistence.ts', {
    ...serviceModules,
    '@/utils/activeSession': activeSessionUtils,
    '@/utils/activeSessionStorage': activeSessionStorage,
  })
  const saveSessionSetsUtils = loadSource('utils/saveSessionSets.ts')
  const saveSessionSetsHook = loadSource('hooks/useSaveSessionSets.ts', {
    react: hooks,
    ...serviceModules,
    '@/utils/activeSession': activeSessionUtils,
    '@/utils/saveSessionSets': saveSessionSetsUtils,
    '@/utils/setPersistence': setPersistence,
  })
  const { useActiveSession: runHook } = loadSource('hooks/useActiveSession.ts', {
    react: hooks,
    ...serviceModules,
    '@/hooks/useSaveSessionSets': saveSessionSetsHook,
    '@/utils/activeSession': activeSessionUtils,
    '@/utils/activeSessionStorage': activeSessionStorage,
    '@/utils/saveSessionSets': saveSessionSetsUtils,
    '@/utils/setPersistence': setPersistence,
    '@/utils/sessionNavigation': {
      canEditSession,
      canEditSessionObservation,
      canViewSession,
      createUnavailableSessionWorkout,
    },
  })
  const render = () => { cursor = 0; return runHook({ initialSessionId: id, onConsumeLocationState() {} }) }
  render()
  for (const effect of [...effects]) effect()
  for (let attempt = 0; attempt < 20; attempt++) {
    await setImmediate()
    const result = render()
    if (!result.isLoading) return { result, reads, writes }
  }
  throw new Error('Session did not finish loading')
}

test('opening a card loads the exact owner session rather than the latest open session', async () => {
  const { result, reads, writes } = await openSession({ id: 42 })
  assert.equal(result.session?.id, 42)
  assert.equal(result.isReadOnly, false)
  assert.ok(reads.includes('session:42'))
  assert.ok(!reads.includes('latest-open'))
  assert.deepEqual(writes, [])
})

test('public sessions of another user skip private planning and every mutation stays blocked', async () => {
  const { result, reads, writes } = await openSession({ owner: 8, isPublic: true, missingWorkout: true })
  assert.equal(result.isReadOnly, true)
  assert.equal(result.isNotFound, false)
  assert.equal(result.groups[0].sets[0].metricInput, '10')
  assert.ok(!reads.includes('week') && !reads.includes('mesocycle'))
  await result.toggleVisibility(false)
  result.updateSetField(8, 'set-1', 'weightInput', '50')
  result.updateObservationDraft('No debería guardarse')
  await result.toggleSetComplete(8, 'set-1')
  result.addDraftSet(8)
  await result.deleteLastSet(8)
  assert.equal(await result.saveAllSets(), null)
  assert.equal(await result.closeSession(), false)
  await result.startSession()
  assert.deepEqual(writes, [])
})

test('closed sessions preserve all sets beyond the first backend page and keep sets read only while allowing owner comments', async () => {
  const { result } = await openSession({ closed: true, setCount: 501 })
  assert.equal(result.isReadOnly, true)
  assert.equal(result.canEditObservation, true)
  assert.equal(result.groups[0].sets.length, 501)
})

test('private foreign, missing and malformed sessions never create or select another session', async () => {
  for (const options of [{ owner: 8 }, { missingSession: true }, { id: 0 }]) {
    const { result, reads, writes } = await openSession(options)
    assert.equal(result.isNotFound, true)
    assert.equal(result.session, null)
    assert.ok(!reads.includes('latest-open'))
    await result.startSession()
    assert.deepEqual(writes, [])
  }
})
