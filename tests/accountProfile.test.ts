import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { AuthUser } from '../src/types/auth.ts'
import { buildAccountProfileUpdate, toAccountProfileDraft } from '../src/utils/accountProfile.ts'

const user: AuthUser = {
  id: 7,
  email: 'alex@example.test',
  name: 'Álex',
  lastname: 'García',
  birth_date: '1997-04-04',
  gender: 'PREFIERO NO DECIR',
  height_cm: 177,
  role: 'ADMIN',
  status: 'ACTIVO',
  created_at: '2024-01-01T10:00:00',
}

test('profile updates include only changed personal fields even for an administrator', () => {
  const draft = { ...toAccountProfileDraft(user), name: '  Ana  ', email: 'other@example.test', id: 99, role: 'CLIENTE' }
  assert.deepEqual(buildAccountProfileUpdate(user, draft), { changes: { name: 'Ana' }, errors: {} })
})

test('clearing optional profile fields sends explicit nulls', () => {
  const draft = { ...toAccountProfileDraft(user), lastname: '', height_cm: '', gender: '', birth_date: '' }
  assert.deepEqual(buildAccountProfileUpdate(user, draft).changes, {
    lastname: null, birth_date: null, gender: null, height_cm: null,
  })
})

test('an unchanged partial account does not write missing optional fields', () => {
  const partial = { ...user, lastname: null, birth_date: undefined, gender: undefined, height_cm: undefined }
  assert.deepEqual(buildAccountProfileUpdate(partial, toAccountProfileDraft(partial)), { changes: {}, errors: {} })
})

test('invalid profile values are marked by field instead of being sent', () => {
  const draft = { ...toAccountProfileDraft(user), name: ' ', lastname: 'A'.repeat(151), birth_date: '2999-02-01', gender: 'UNKNOWN', height_cm: '49.5' }
  const result = buildAccountProfileUpdate(user, draft)
  assert.deepEqual(result.changes, {})
  assert.deepEqual(Object.keys(result.errors), ['name', 'lastname', 'birth_date', 'gender', 'height_cm'])
})
