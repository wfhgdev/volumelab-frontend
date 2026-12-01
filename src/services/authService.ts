import { isAxiosError } from 'axios'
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

function buildCurrentUserErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'Ha ocurrido un error inesperado.'
  }
  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }
  return 'No se pudo obtener la información del usuario.'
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
