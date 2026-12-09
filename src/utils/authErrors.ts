import type { RegisterFieldErrors } from '../types/auth.ts'

export const BLOCKED_ACCOUNT_LOGIN_MESSAGE =
  'Tu cuenta está bloqueada. Contacta con un administrador para recuperar el acceso.'

const BLOCKED_DETAIL_PATTERN = /block|bloquead|suspend|desactivad|inactive/i

export class RegisterServiceError extends Error {
  fieldErrors: RegisterFieldErrors

  constructor(message: string, fieldErrors: RegisterFieldErrors = {}, cause?: unknown) {
    super(message, { cause })
    this.name = 'RegisterServiceError'
    this.fieldErrors = fieldErrors
  }
}

export function resolveLoginErrorMessage(status: number | undefined, detail: unknown): string {
  const detailText = typeof detail === 'string' ? detail.trim() : ''
  const isBlockedAccount =
    status === 403 || status === 423 || (detailText !== '' && BLOCKED_DETAIL_PATTERN.test(detailText))

  if (isBlockedAccount) {
    return BLOCKED_ACCOUNT_LOGIN_MESSAGE
  }
  if (status === 401) {
    return 'Email o contraseña incorrectos.'
  }
  return 'No se pudo iniciar sesión. Inténtalo de nuevo.'
}
