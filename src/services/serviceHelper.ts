import { isAxiosError } from 'axios'
import api from './api'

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

export function toServiceError(error: unknown, fallbackMessage: string): Error {
  if (!isAxiosError(error)) {
    return new Error('Ha ocurrido un error inesperado.', { cause: error })
  }
  if (!error.response) {
    return new Error('No se pudo conectar con el servidor.', { cause: error })
  }
  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
  const detailMessage = extractApiDetailMessage(detail)
  return new Error(detailMessage ?? fallbackMessage, { cause: error })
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

export function createCrudService<TItem, TCreate, TUpdate, TListParams extends object>(
  basePath: string,
  messages: CrudMessages,
) {
  return {
    list: (params?: TListParams) =>
      runRequest<TItem[]>(() => api.get<TItem[]>(`${basePath}/`, { params }), messages.list),
    getById: (id: number) =>
      runRequest<TItem>(() => api.get<TItem>(`${basePath}/${id}`), messages.get),
    create: (payload: TCreate) =>
      runRequest<TItem>(() => api.post<TItem>(`${basePath}/`, payload), messages.create),
    update: (id: number, payload: TUpdate) =>
      runRequest<TItem>(() => api.put<TItem>(`${basePath}/${id}`, payload), messages.update),
    remove: (id: number) =>
      runVoidRequest(() => api.delete(`${basePath}/${id}`), messages.remove),
  }
}
