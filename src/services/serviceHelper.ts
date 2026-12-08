import { isAxiosError, type AxiosRequestConfig } from 'axios'
import api from './api'

export class ServiceError extends Error {
  status?: number

  constructor(message: string, status?: number, cause?: unknown) {
    super(message, { cause })
    this.name = 'ServiceError'
    this.status = status
  }
}

function extractApiDetailMessage(detail: unknown): string | null {
  if (typeof detail === 'string' && detail.trim()) {
    return detail.trim()
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: unknown } | undefined
    if (first && typeof first.msg === 'string' && first.msg.trim()) {
      return first.msg.replace(/^Value error,\s*/i, '').trim()
    }
  }
  return null
}

export function getErrorStatus(error: unknown): number | undefined {
  if (error instanceof ServiceError && error.status !== undefined) {
    return error.status
  }
  if (isAxiosError(error)) {
    return error.response?.status
  }
  if (error instanceof Error && isAxiosError(error.cause)) {
    return error.cause.response?.status
  }
  return undefined
}

export function isRequestCanceled(error: unknown): boolean {
  if (isAxiosError(error) && error.code === 'ERR_CANCELED') {
    return true
  }
  if (error instanceof Error) {
    if (error.name === 'CanceledError' || error.name === 'AbortError') {
      return true
    }
    if (isAxiosError(error.cause) && error.cause.code === 'ERR_CANCELED') {
      return true
    }
  }
  return false
}

export function toServiceError(error: unknown, fallbackMessage: string): Error {
  if (isRequestCanceled(error)) {
    return error instanceof Error ? error : new Error('Solicitud cancelada.', { cause: error })
  }
  if (!isAxiosError(error)) {
    return new ServiceError('Ha ocurrido un error inesperado.', undefined, error)
  }
  if (!error.response) {
    return new ServiceError('No se pudo conectar con el servidor.', undefined, error)
  }
  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
  const detailMessage = extractApiDetailMessage(detail)
  return new ServiceError(detailMessage ?? fallbackMessage, error.response.status, error)
}

export async function runRequest<T>(
  request: () => Promise<{ data: T }>,
  fallbackMessage: string,
): Promise<T> {
  try {
    const response = await request()
    return response.data
  } catch (error) {
    throw toServiceError(error, fallbackMessage)
  }
}

export async function runVoidRequest(
  request: () => Promise<unknown>,
  fallbackMessage: string,
): Promise<void> {
  try {
    await request()
  } catch (error) {
    throw toServiceError(error, fallbackMessage)
  }
}

type CrudMessages = {
  list: string
  get: string
  create: string
  update: string
  remove: string
}

export type RequestOptions = {
  signal?: AbortSignal
  skipAuthRedirect?: boolean
}

export function createCrudService<TItem, TCreate, TUpdate, TListParams extends object>(
  basePath: string,
  messages: CrudMessages,
) {
  return {
    list: (params?: TListParams, options?: RequestOptions) =>
      runRequest<TItem[]>(
        () => api.get<TItem[]>(`${basePath}/`, { params, signal: options?.signal }),
        messages.list,
      ),
    getById: (id: number, options?: RequestOptions) =>
      runRequest<TItem>(
        () => api.get<TItem>(`${basePath}/${id}`, { signal: options?.signal } as AxiosRequestConfig),
        messages.get,
      ),
    create: (payload: TCreate, options?: RequestOptions) =>
      runRequest<TItem>(
        () => api.post<TItem>(`${basePath}/`, payload, { signal: options?.signal }),
        messages.create,
      ),
    update: (id: number, payload: TUpdate, options?: RequestOptions) =>
      runRequest<TItem>(
        () => api.put<TItem>(`${basePath}/${id}`, payload, { signal: options?.signal }),
        messages.update,
      ),
    remove: (id: number, options?: RequestOptions) =>
      runVoidRequest(
        () =>
          api.delete(`${basePath}/${id}`, {
            signal: options?.signal,
            skipAuthRedirect: options?.skipAuthRedirect,
          }),
        messages.remove,
      ),
  }
}
