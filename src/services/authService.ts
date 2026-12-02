import { isAxiosError } from 'axios'
<<<<<<< HEAD
import type {
  LoginCredentials,
  LoginResponse,
  RegisterFieldErrors,
  RegisterFieldName,
  RegisteredUserResponse,
  RegisterPayload,
} from '@/types/auth'
import { RegisterServiceError } from '@/utils/authErrors'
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
=======
import api from '@/services/api'
import type { AuthUser, LoginCredentials, LoginResponse } from '@/types/auth'

const LOGIN_ENDPOINT = '/auth/login'
const CURRENT_USER_ENDPOINT = '/auth/me'

function isRequestCanceled(error: unknown): boolean {
  if (isAxiosError(error) && error.code === 'ERR_CANCELED') {
    return true
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return true
  }
  return error instanceof Error && (error.name === 'CanceledError' || error.name === 'AbortError')
>>>>>>> origin/feature/exercise-catalog
}

function buildLoginErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'Ha ocurrido un error inesperado.'
  }
  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }
  if (error.response.status === 401) {
    return 'Email o contraseña incorrectos.'
  }
  return 'No se pudo iniciar sesión. Inténtalo de nuevo.'
}

<<<<<<< HEAD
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
=======
function buildCurrentUserErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'Ha ocurrido un error inesperado.'
  }
  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }
  return 'No se pudo obtener la información del usuario.'
>>>>>>> origin/feature/exercise-catalog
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

<<<<<<< HEAD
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

export function getCurrentUser(options?: RequestOptions): Promise<RegisteredUserResponse> {
  return runRequest<RegisteredUserResponse>(
    () => api.get<RegisteredUserResponse>(ME_ENDPOINT, { signal: options?.signal }),
    'No se pudo obtener el perfil del usuario.',
  )
}
=======
export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  try {
    const response = await api.get<AuthUser>(CURRENT_USER_ENDPOINT, { signal })
    return response.data
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw new Error(buildCurrentUserErrorMessage(error), { cause: error })
  }
}
>>>>>>> origin/feature/exercise-catalog
