import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { AxiosError, type AxiosInstance } from 'axios'
import { createServer, type ViteDevServer } from 'vite'

let server: ViteDevServer
let api: AxiosInstance
let progress: typeof import('../src/services/progressService.ts')

before(async () => {
  server = await createServer({
    configFile: false,
    envDir: false,
    resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  api = (await server.ssrLoadModule('/src/services/api.ts')).default
  progress = await server.ssrLoadModule('/src/services/progressService.ts') as typeof progress
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null } })
})

after(async () => { await server?.close() })

test('progress collects workouts beyond 500 and requests sets only for owned sessions', async () => {
  const controller = new AbortController()
  const setRequests: number[] = []
  api.defaults.adapter = async (config) => {
    assert.equal(config.signal, controller.signal)
    const page = config.params
    let data: unknown
    switch (config.url) {
      case '/auth/me': data = { id: 7, role: 'ADMIN' }; break
      case '/weight-history/':
        assert.equal(page.user_id, 7)
        data = [{ user_id: 7, weight_kg: '72.5' }, { user_id: 8, weight_kg: '80' }]
        break
      case '/workout-sessions/':
        assert.equal(page.user_id, 7)
        data = [{ id: 3, user_id: 7 }, { id: 8, user_id: 9 }]
        break
      case '/workout-sets/':
        setRequests.push(page.session_id)
        data = [{ session_id: 3, volume_load: '160.5' }]
        break
      case '/workouts/':
        assert.equal(page.state, true)
        data = page.skip === 0 ? Array.from({ length: 500 }, (_, id) => ({ id })) : [{ id: 500 }]
        break
      case '/muscle-groups/':
      case '/muscle-workouts/': data = []; break
      default: throw new Error('Unexpected request ' + config.url)
    }
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }
  const result = await progress.loadProgress(controller.signal)
  assert.equal(result.workouts.length, 501)
  assert.deepEqual(setRequests, [3])
  assert.deepEqual(result.weightHistory.map((weight) => weight.weight_kg), [72.5])
  assert.equal(result.workoutSets[0].volume_load, 160.5)
})

test('leaving progress cancels in-flight requests before loading the session sets', async () => {
  const controller = new AbortController()
  const paths: string[] = []
  api.defaults.adapter = async (config) => {
    paths.push(config.url ?? '')
    if (config.url === '/auth/me') {
      return { data: { id: 7 }, status: 200, statusText: 'OK', headers: {}, config }
    }
    controller.abort()
    return { data: [], status: 200, statusText: 'OK', headers: {}, config }
  }
  await assert.rejects(progress.loadProgress(controller.signal), { name: /AbortError|CanceledError/ })
  assert.ok(!paths.includes('/workout-sets/'))
})

test('a failed weight registration preserves the backend message, HTTP status and cause', async () => {
  const failure = new AxiosError('Unprocessable Content')
  api.defaults.adapter = async (config) => {
    failure.response = { config, status: 422, statusText: 'Unprocessable Content', headers: {}, data: { detail: 'Peso fuera de rango.' } }
    throw failure
  }
  await assert.rejects(progress.createWeightEntry(400), { message: 'Peso fuera de rango.', status: 422, cause: failure })
})
