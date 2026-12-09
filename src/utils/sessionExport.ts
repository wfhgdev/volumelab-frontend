import type { ExportFormat } from '../types/training.ts'

type ExportableSession = {
  id: number
  title?: string | null
  session_date?: string | null
}

function sanitizeFilenameSegment(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function buildSessionExportFilename(
  session: ExportableSession,
  format: ExportFormat,
): string {
  const titleSlug = session.title ? sanitizeFilenameSegment(session.title) : ''
  const baseName = titleSlug || `sesion-${session.id}`
  const datePart = session.session_date ? `-${session.session_date.slice(0, 10)}` : ''
  return `${baseName}${datePart}.${format}`
}

export function downloadBlob(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}
