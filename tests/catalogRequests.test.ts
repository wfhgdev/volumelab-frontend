import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { AxiosInstance } from 'axios'
import type { ViteDevServer } from 'vite'
import { createServiceTestServer } from './helpers/serviceTestServer.ts'

let server: ViteDevServer
let api: AxiosInstance
let catalog: typeof import('../src/services/catalogService.ts')

before(async () => {
  const fixture = await createServiceTestServer()
  server = fixture.server
  api = fixture.api
  catalog = await server.ssrLoadModule('/src/services/catalogService.ts') as typeof catalog
})

after(async () => { await server?.close() })

test('public session quota requests every page for the current owner, including admin users', async () => {
  const controller = new AbortController()
  const offsets: number[] = []
  api.defaults.adapter = async (config) => {
    assert.equal(config.signal, controller.signal)
    let data: unknown
    if (config.url === '/auth/me') {
      data = { id: 8, role: 'ADMIN' }
    } else if (config.url === '/workouts/') {
      assert.equal(config.params.created_by, 8)
      data = [{ id: 1 }]
    } else {
      assert.equal(config.url, '/workout-sessions/')
      assert.equal(config.params.user_id, 8)
      assert.equal(config.params.public, true)
      offsets.push(config.params.skip)
      data = config.params.skip === 0
        ? Array(500).fill({ user_id: 8, public: true })
        : [{ user_id: 8, public: true }, { user_id: 7, public: true }, { user_id: 8, public: false }]
    }
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }
  assert.deepEqual(await catalog.loadPublicQuota(controller.signal), { exercises: 1, sessions: 501 })
  assert.deepEqual(offsets, [0, 500])
})

test('visible items reuse scores across pages and tolerate an unavailable rating', async () => {
  const signal = new AbortController().signal
  const calls: number[] = []
  const cache = new Map<number, { total_rates: number } | null>()
  async function getScore(id: number) {
    calls.push(id)
    if (id === 2) throw new Error('Sin valoración')
    return { total_rates: 1 }
  }
  await catalog.attachCatalogScores([{ id: 1 }], cache, getScore, signal)
  const items = await catalog.attachCatalogScores([{ id: 1 }, { id: 2 }], cache, getScore, signal)
  assert.deepEqual(calls, [1, 2])
  assert.deepEqual(items.map((item) => item.score), [{ total_rates: 1 }, null])
})
