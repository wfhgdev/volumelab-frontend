import type { SessionScore } from '@/types/tracking'
import api from './api'
import { runRequest, type RequestOptions } from './serviceHelper'

export function getSessionScore(sessionId: number, options?: RequestOptions): Promise<SessionScore> {
  return runRequest(
    () => api.get<SessionScore>(`/session-rates/session/${sessionId}/score`, { signal: options?.signal }),
    'No se pudo obtener la puntuación de la sesión.',
  )
}
