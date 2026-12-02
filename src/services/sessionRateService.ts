import type {
  SessionRate,
  SessionRateCreate,
  SessionRateListParams,
  SessionRateUpdate,
  SessionScore,
} from '@/types/tracking'
import api from './api'
import { createCrudService, runRequest } from './serviceHelper'

const BASE_PATH = '/session-rates'

const sessionRateCrud = createCrudService<
  SessionRate,
  SessionRateCreate,
  SessionRateUpdate,
  SessionRateListParams
>(BASE_PATH, {
  list: 'No se pudieron obtener las valoraciones de la sesión.',
  get: 'No se pudo obtener la valoración de la sesión.',
  create: 'No se pudo registrar la valoración de la sesión.',
  update: 'No se pudo actualizar la valoración de la sesión.',
  remove: 'No se pudo eliminar la valoración de la sesión.',
})

export const listSessionRates = sessionRateCrud.list
export const getSessionRate = sessionRateCrud.getById
export const createSessionRate = sessionRateCrud.create
export const updateSessionRate = sessionRateCrud.update
export const deleteSessionRate = sessionRateCrud.remove

export function upsertSessionRate(payload: SessionRateCreate): Promise<SessionRate> {
  return runRequest<SessionRate>(
    () => api.post<SessionRate>(`${BASE_PATH}/upsert`, payload),
    'No se pudo guardar la valoración de la sesión.',
  )
}

export function getSessionScore(sessionId: number): Promise<SessionScore> {
  return runRequest<SessionScore>(
    () => api.get<SessionScore>(`${BASE_PATH}/session/${sessionId}/score`),
    'No se pudo obtener la puntuación de la sesión.',
  )
}

export function getUserSessionRate(sessionId: number, userId: number): Promise<SessionRate> {
  return runRequest<SessionRate>(
    () => api.get<SessionRate>(`${BASE_PATH}/session/${sessionId}/user/${userId}`),
    'No se pudo obtener la valoración del usuario.',
  )
}
