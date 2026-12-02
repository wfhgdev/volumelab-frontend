import type { AuditListParams, AuditRecord } from '@/types/tracking'
import api from './api'
import { runRequest } from './serviceHelper'

const BASE_PATH = '/audits'

export function listAudits(params?: AuditListParams): Promise<AuditRecord[]> {
  return runRequest<AuditRecord[]>(
    () => api.get<AuditRecord[]>(`${BASE_PATH}/`, { params }),
    'No se pudieron obtener los registros de auditoría.',
  )
}

export function getAudit(auditId: number): Promise<AuditRecord> {
  return runRequest<AuditRecord>(
    () => api.get<AuditRecord>(`${BASE_PATH}/${auditId}`),
    'No se pudo obtener el registro de auditoría.',
  )
}
