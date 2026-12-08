import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'
import ts from 'typescript'
import type { Mesocycle, MesocycleCreate } from '../src/types/training.ts'
import { sortMesocyclesForPicker } from '../src/utils/sessionMetadata.ts'

type Resource = { data: string | null; error: string | null; isLoading: boolean; reload: () => void; updateData: (updater: (value: string) => string) => void }
type Loader = (signal: AbortSignal) => Promise<string>
type Slot = { value?: unknown; dependencies?: unknown[]; cleanup?: () => void }

function loadHookModule<T>(filename: string, dependencies: Record<string, unknown>): T {
  const source = readFileSync(new URL(`../src/hooks/${filename}`, import.meta.url), 'utf8')
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  const loaded = { exports: {} }
  new Function('require', 'exports', 'module', output)((name: string) => {
    if (!(name in dependencies)) throw new Error(name)
    return dependencies[name]
  }, loaded.exports, loaded)
  return loaded.exports as T
}

function createHookHarness<Args extends unknown[], Result>(load: (hooks: Record<string, unknown>) => (...args: Args) => Result) {
  const slots: Slot[] = []
  const effects: Array<() => void> = []
  let cursor = 0
  const hooks = {
    useState(initial: unknown) {
      const position = cursor++
      slots[position] ??= { value: initial }
      return [slots[position].value, (next: unknown) => { slots[position].value = typeof next === 'function' ? next(slots[position].value) : next }]
    },
    useRef(initial: unknown) {
      const position = cursor++
      slots[position] ??= { value: { current: initial } }
      return slots[position].value
    },
    useCallback(callback: unknown, dependencies: unknown[]) {
      const position = cursor++
      if (!slots[position] || dependencies.some((value, index) => !Object.is(value, slots[position].dependencies?.[index]))) slots[position] = { value: callback, dependencies }
      return slots[position].value
    },
    useEffect(callback: () => (() => void) | undefined, dependencies: unknown[]) {
      const position = cursor++
      if (slots[position] && dependencies.every((value, index) => Object.is(value, slots[position].dependencies?.[index]))) return
      effects.push(() => {
        slots[position]?.cleanup?.()
        slots[position] = { dependencies, cleanup: callback() }
      })
    },
  }
  const hook = load(hooks)
  return {
    render(...args: Args) {
      cursor = 0
      const result = hook(...args)
      for (const effect of effects.splice(0)) effect()
      return result
    },
    unmount() { for (const slot of slots) slot.cleanup?.() },
  }
}

function resourceModule(hooks: Record<string, unknown>) {
  return loadHookModule<{ useAsyncResource: (key: string | null, load: Loader) => Resource }>('useAsyncResource.ts', {
    react: hooks,
    '@/services/serviceHelper': { isRequestCanceled: () => false },
  })
}

function createResourceHarness() {
  return createHookHarness<[string | null, Loader], Resource>((hooks) => resourceModule(hooks).useAsyncResource)
}

test('switching weeks aborts the old request and a late response cannot overwrite the selected week', async () => {
  const harness = createResourceHarness()
  let firstSignal: AbortSignal | undefined
  let resolveFirst: (value: string) => void = () => {}
  const first: Loader = (signal) => { firstSignal = signal; return new Promise((resolve) => { resolveFirst = resolve }) }
  const second: Loader = async () => 'week 2'
  assert.equal(harness.render('week:1', first).isLoading, true)
  assert.equal(harness.render('week:2', second).data, null)
  assert.equal(firstSignal?.aborted, true)
  await setImmediate()
  assert.equal(harness.render('week:2', second).data, 'week 2')
  resolveFirst('week 1')
  await setImmediate()
  assert.equal(harness.render('week:2', second).data, 'week 2')
  harness.unmount()
})

test('failed requests can be retried without displaying stale data and unmount aborts the request', async () => {
  const harness = createResourceHarness()
  let attempts = 0
  let signal: AbortSignal | undefined
  const loader: Loader = async (currentSignal) => { signal = currentSignal; if (++attempts === 1) throw new Error('offline'); return 'recovered' }
  assert.equal(harness.render(null, loader).isLoading, false)
  assert.equal(attempts, 0)
  harness.render('weeks', loader)
  await setImmediate()
  const failed = harness.render('weeks', loader)
  assert.equal(failed.error, 'offline')
  failed.reload()
  assert.equal(harness.render('weeks', loader).isLoading, true)
  await setImmediate()
  assert.equal(harness.render('weeks', loader).data, 'recovered')
  harness.unmount()
  assert.equal(signal?.aborted, true)
})

test('updating loaded data keeps it visible without another request and stale updates cannot alter a different resource', async () => {
  const harness = createResourceHarness()
  let requests = 0
  const first: Loader = async () => { requests++; return 'first' }
  const second: Loader = async () => { requests++; return 'second' }
  harness.render('first', first).updateData(() => 'premature')
  await setImmediate()
  const loaded = harness.render('first', first)
  assert.equal(loaded.data, 'first')
  loaded.updateData((value) => `${value} updated`)
  const updated = harness.render('first', first)
  assert.equal(updated.data, 'first updated')
  assert.equal(updated.isLoading, false)
  assert.equal(requests, 1)
  harness.render('second', second)
  loaded.updateData(() => 'stale while switching')
  assert.equal(harness.render('second', second).data, null)
  await setImmediate()
  loaded.updateData(() => 'stale after switching')
  assert.equal(harness.render('second', second).data, 'second')
  assert.equal(requests, 2)
  harness.unmount()
})

type MesocyclesHook = ReturnType<typeof import('../src/hooks/useMesocycles.ts').useMesocycles>
const planned: Mesocycle = { id: 1, user_id: 7, name: 'Planificado', start_date: '2026-12-01', end_date: '2026-12-31', status: 'PLANIFICADO' }
const created: Mesocycle = { ...planned, id: 2, name: 'Activo', status: 'ACTIVO' }

function createMesocyclesHarness({ create, remove }: { create: (payload: MesocycleCreate) => Promise<Mesocycle>; remove: (id: number) => Promise<void> }) {
  let requests = 0
  const loadMesocycleDashboard = async () => { requests++; return { userId: 7, mesocycles: [planned] } }
  const harness = createHookHarness<[], MesocyclesHook>((hooks) => loadHookModule<{ useMesocycles: () => MesocyclesHook }>('useMesocycles.ts', {
    react: hooks,
    './useAsyncResource': resourceModule(hooks),
    '@/services/mesocycleDashboardService': { loadMesocycleDashboard },
    '@/services/mesocycleService': { createMesocycle: create, deleteMesocycle: remove },
    '@/utils/sessionMetadata': { sortMesocyclesForPicker },
  }).useMesocycles)
  return { ...harness, requests: () => requests }
}

test('creation and deletion keep the loaded list visible, sorted and scoped to the current user without reloading', async () => {
  let resolveCreate: (value: Mesocycle) => void = () => {}
  let resolveDelete: () => void = () => {}
  const harness = createMesocyclesHarness({
    create: (payload) => {
      assert.equal(payload.user_id, 7)
      return new Promise((resolve) => { resolveCreate = resolve })
    },
    remove: (id) => {
      assert.equal(id, created.id)
      return new Promise((resolve) => { resolveDelete = resolve })
    },
  })
  harness.render()
  await setImmediate()
  const creation = harness.render().create({ name: 'Activo', start_date: created.start_date, end_date: created.end_date, status: 'ACTIVO', user_id: 99 })
  assert.deepEqual(harness.render().data?.mesocycles, [planned])
  assert.equal(harness.render().isSaving, true)
  resolveCreate(created)
  assert.deepEqual(await creation, created)
  assert.deepEqual(harness.render().data?.mesocycles, [created, planned])
  assert.equal(harness.render().data?.userId, 7)
  assert.equal(harness.render().isLoading, false)
  const deletion = harness.render().remove(created.id)
  assert.deepEqual(harness.render().data?.mesocycles, [created, planned])
  resolveDelete()
  await deletion
  assert.deepEqual(harness.render().data?.mesocycles, [planned])
  assert.equal(harness.render().isLoading, false)
  assert.equal(harness.requests(), 1)
  harness.unmount()
})

test('failed mutations preserve the list, release the saving state and keep foreign ids blocked', async () => {
  let deletionCalls = 0
  const harness = createMesocyclesHarness({
    create: async () => { throw new Error('Creation failed') },
    remove: async () => { deletionCalls++; throw new Error('Deletion failed') },
  })
  harness.render()
  await setImmediate()
  await assert.rejects(harness.render().create({ name: planned.name, start_date: planned.start_date, end_date: planned.end_date }), /Creation failed/)
  assert.deepEqual(harness.render().data?.mesocycles, [planned])
  assert.equal(harness.render().isSaving, false)
  await assert.rejects(harness.render().remove(planned.id), /Deletion failed/)
  assert.deepEqual(harness.render().data?.mesocycles, [planned])
  assert.equal(harness.render().isSaving, false)
  await assert.rejects(harness.render().remove(99), /No puedes eliminar/)
  assert.equal(deletionCalls, 1)
  assert.equal(harness.render().isLoading, false)
  assert.equal(harness.requests(), 1)
  harness.unmount()
})
