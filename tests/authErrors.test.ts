import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BLOCKED_ACCOUNT_LOGIN_MESSAGE,
  resolveLoginErrorMessage,
} from '../src/utils/authErrors.ts'

test('resolveLoginErrorMessage returns blocked account message for 403 responses', () => {
  assert.equal(resolveLoginErrorMessage(403, 'User is blocked'), BLOCKED_ACCOUNT_LOGIN_MESSAGE)
  assert.equal(resolveLoginErrorMessage(403, undefined), BLOCKED_ACCOUNT_LOGIN_MESSAGE)
})

test('resolveLoginErrorMessage detects blocked detail even on 401 or 423 responses', () => {
  assert.equal(resolveLoginErrorMessage(423, undefined), BLOCKED_ACCOUNT_LOGIN_MESSAGE)
  assert.equal(resolveLoginErrorMessage(401, 'Usuario bloqueado'), BLOCKED_ACCOUNT_LOGIN_MESSAGE)
  assert.equal(resolveLoginErrorMessage(401, 'Account is blocked'), BLOCKED_ACCOUNT_LOGIN_MESSAGE)
})

test('resolveLoginErrorMessage returns invalid credentials message for standard 401', () => {
  assert.equal(resolveLoginErrorMessage(401, 'Invalid credentials'), 'Email o contraseña incorrectos.')
  assert.equal(resolveLoginErrorMessage(401, undefined), 'Email o contraseña incorrectos.')
})

test('resolveLoginErrorMessage returns generic fallback for unexpected server errors', () => {
  assert.equal(
    resolveLoginErrorMessage(500, 'Internal server error'),
    'No se pudo iniciar sesión. Inténtalo de nuevo.',
  )
})
