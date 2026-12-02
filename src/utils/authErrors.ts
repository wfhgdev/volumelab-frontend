import type { RegisterFieldErrors } from '@/types/auth'

export class RegisterServiceError extends Error {
  fieldErrors: RegisterFieldErrors

  constructor(message: string, fieldErrors: RegisterFieldErrors = {}, cause?: unknown) {
    super(message, { cause })
    this.name = 'RegisterServiceError'
    this.fieldErrors = fieldErrors
  }
}
