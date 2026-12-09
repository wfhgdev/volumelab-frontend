import assert from 'node:assert/strict'
import { test } from 'node:test'
import { collectPages, iteratePages } from '../src/services/pagination.ts'

test('collects an entire collection including records after the first page', async () => {
  const values = Array.from({ length: 1001 }, (_, index) => index)
  const offsets: number[] = []
  const result = await collectPages(async ({ skip, limit }) => {
    offsets.push(skip)
    return values.slice(skip, skip + limit)
  })
  assert.deepEqual(result, values)
  assert.deepEqual(offsets, [0, 500, 1000])
})

test('an aborted page is discarded and prevents the next request', async () => {
  const controller = new AbortController()
  let calls = 0
  await assert.rejects(collectPages(async ({ limit }, { signal }) => {
    calls++
    assert.equal(signal, controller.signal)
    controller.abort()
    return Array<number>(limit).fill(1)
  }, controller.signal), { name: 'AbortError' })
  assert.equal(calls, 1)
})

test('a caller that finds its item can stop before requesting another page', async () => {
  let calls = 0
  for await (const page of iteratePages(async ({ limit }) => {
    calls++
    return Array<number>(limit).fill(1)
  })) {
    assert.equal(page[0], 1)
    break
  }
  assert.equal(calls, 1)
})
