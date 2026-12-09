import { isAxiosError } from 'axios'
import type {
  AuthUser,
  LoginCredentials,
  LoginResponse,
  RegisterFieldErrors,
  RegisterFieldName,
  RegisteredUserResponse,
  RegisterPayload,
} from '@/types/auth'
import { RegisterServiceError, resolveLoginErrorMessage } from '@/utils/authErrors'
import api from './api'
import { runRequest, type RequestOptions } from './serviceHelper'

const LOGIN_ENDPOINT = '/auth/login'
const REGISTER_ENDPOINT = '/auth/register'
const ME_ENDPOINT = '/auth/me'

const BACKEND_FIELD_MAP: Record<string, RegisterFieldName> = {
  name: 'name',
  lastname: 'lastname',
  email: 'email',
  password: 'password',
  birth_date: 'birth_date',
  gender: 'gender',
  height_cm: 'height_cm',
  initial_weight_kg: 'initial_weight_kg',
}

type ValidationDetailItem = {
  loc?: unknown[]
  msg?: unknown
}

function buildLoginErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'Ha ocurrido un error inesperado.'
  }
  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }
  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
  return resolveLoginErrorMessage(error.response.status, detail)
}

function cleanValidationMessage(message: string): string {
  return message.replace(/^Value error,\s*/i, '').trim()
}

function extractFieldErrors(detail: unknown): RegisterFieldErrors {
  if (!Array.isArray(detail)) {
    return {}
  }

  const errors: RegisterFieldErrors = {}
  for (const item of detail as ValidationDetailItem[]) {
    if (!Array.isArray(item.loc) || typeof item.msg !== 'string') {
      continue
    }
    const rawField = item.loc.at(-1)
    if (typeof rawField !== 'string') {
      continue
    }
    const mappedField = BACKEND_FIELD_MAP[rawField]
    if (mappedField && !errors[mappedField]) {
      errors[mappedField] = cleanValidationMessage(item.msg)
    }
  }
  return errors
}

function buildRegisterError(error: unknown): RegisterServiceError {
  if (!isAxiosError(error)) {
    return new RegisterServiceError('Ha ocurrido un error inesperado.', {}, error)
  }
  if (!error.response) {
    return new RegisterServiceError('No se pudo conectar con el servidor.', {}, error)
  }

  const { status, data } = error.response
  const detail = (data as { detail?: unknown } | undefined)?.detail

  if (status === 409) {
    const conflictMessage =
      typeof detail === 'string' && detail.trim()
        ? detail
        : 'Ya existe una cuenta registrada con este email.'
    return new RegisterServiceError(conflictMessage, { email: conflictMessage }, error)
  }

  if (status === 400 || status === 422) {
    const fieldErrors = extractFieldErrors(detail)
    const generalMessage =
      typeof detail === 'string' && detail.trim()
        ? detail
        : 'Revisa los campos marcados en el formulario.'
    return new RegisterServiceError(generalMessage, fieldErrors, error)
  }

  return new RegisterServiceError('No se pudo completar el registro. Inténtalo de nuevo.', {}, error)
}

function isAbortSignal(value: AbortSignal | RequestOptions): value is AbortSignal {
  return (
    (typeof AbortSignal !== 'undefined' && value instanceof AbortSignal) ||
    ('aborted' in value && typeof value.aborted === 'boolean')
  )
}

function resolveRequestSignal(signalOrOptions?: AbortSignal | RequestOptions): AbortSignal | undefined {
  if (!signalOrOptions) {
    return undefined
  }
  return isAbortSignal(signalOrOptions) ? signalOrOptions : signalOrOptions.signal
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  try {
    const response = await api.post<{ access_token: string }>(LOGIN_ENDPOINT, credentials, {
      skipAuthRedirect: true,
    })
    return { token: response.data.access_token }
  } catch (error) {
    throw new Error(buildLoginErrorMessage(error), { cause: error })
  }
}

export async function register(payload: RegisterPayload): Promise<RegisteredUserResponse> {
  try {
    const response = await api.post<RegisteredUserResponse>(REGISTER_ENDPOINT, payload, {
      skipAuthRedirect: true,
    })
    return response.data
  } catch (error) {
    throw buildRegisterError(error)
  }
}

export function getCurrentUser(signalOrOptions?: AbortSignal | RequestOptions): Promise<AuthUser> {
  const signal = resolveRequestSignal(signalOrOptions)
  return runRequest<AuthUser>(
    () => api.get<AuthUser>(ME_ENDPOINT, { signal }),
    'No se pudo obtener el perfil del usuario.',
  )
}
