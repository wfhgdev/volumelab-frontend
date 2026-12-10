import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServiceTestServer } from './helpers/serviceTestServer.ts'

test('exercise detail includes personal records beyond page one and excludes other users', async (context) => {
  const { server, api } = await createServiceTestServer()
  context.after(() => server.close())
  const { loadExerciseDetail } = await server.ssrLoadModule('/src/services/exerciseDetailService.ts')
  const signal = new AbortController().signal
  const offsets: number[] = []
  const set = { session_id: 2, completed: true, reps: 10, effective_weight_kg: '50', volume_load: '500' }
  const responses: Record<string, unknown> = {
    '/auth/me': { id: 8, role: 'ADMIN' },
    '/workout-sessions/': [{ id: 2, user_id: 8 }, { id: 3, user_id: 9 }],
    '/workouts/1': { id: 1, type: 'DINAMICO', public: true, state: true },
    '/muscle-workouts/': [],
    '/muscle-groups/': [],
    '/workout-rates/workout/1/score': { avg_rate: 4, total_rates: 1 },
    '/workout-rates/workout/1/user/8': { rate: 4 },
  }
  api.defaults.adapter = async (config) => {
    assert.equal(config.signal, signal)
    let data = responses[config.url!]
    if (config.url === '/workout-sets/') {
      assert.equal(config.params.exercise_id, 1)
      offsets.push(config.params.skip)
      data = config.params.skip === 0 ? Array(500).fill(set) : [
        { ...set, volume_load: '750' },
        { ...set, session_id: 3, volume_load: '950' },
      ]
    }
    assert.notEqual(data, undefined, config.url)
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }
  const detail = await loadExerciseDetail(1, signal)
  assert.equal(detail.personalBest.volumeLoad, '750')
  assert.deepEqual(offsets, [0, 500])
})
