import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'
import ts from 'typescript'

type Resource = { data: string | null; error: string | null; isLoading: boolean; reload: () => void }
type Loader = (signal: AbortSignal) => Promise<string>
type Slot = { value?: unknown; dependencies?: unknown[]; cleanup?: () => void }

function createResourceHarness() {
  const slots: Slot[] = []
  const effects: Array<() => void> = []
  let cursor = 0
  const hooks = {
    useState(initial: unknown) {
      const position = cursor++
      slots[position] ??= { value: initial }
      return [slots[position].value, (next: unknown) => { slots[position].value = typeof next === 'function' ? next(slots[position].value) : next }]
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
  const source = readFileSync(new URL('../src/hooks/useAsyncResource.ts', import.meta.url), 'utf8')
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  const loaded = { exports: {} }
  new Function('require', 'exports', 'module', output)((name: string) => {
    if (name === 'react') return hooks
    if (name === '@/services/serviceHelper') return { isRequestCanceled: () => false }
    throw new Error(name)
  }, loaded.exports, loaded)
  const hook = (loaded.exports as { useAsyncResource: (key: string | null, load: Loader) => Resource }).useAsyncResource
  return {
    render(key: string | null, load: Loader) {
      cursor = 0
      const result = hook(key, load)
      for (const effect of effects.splice(0)) effect()
      return result
    },
    unmount() { for (const slot of slots) slot.cleanup?.() },
  }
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
