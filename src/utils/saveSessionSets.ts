import type { EditableSetRow, SessionExerciseGroup } from '@/types/activeSession'

export function isRowSavable(row: EditableSetRow): boolean {
  if (row.completed) {
    return false
  }
  if (row.id !== null) {
    return row.isDirty
  }
  return row.weightInput.trim().length > 0 || row.metricInput.trim().length > 0
}

export function countSavableRows(groups: ReadonlyArray<SessionExerciseGroup>): number {
  let count = 0
  for (const group of groups) {
    for (const row of group.sets) {
      if (isRowSavable(row)) {
        count += 1
      }
    }
  }
  return count
}

export function formatSaveAllNotice(savedCount: number, failedCount: number): string | null {
  if (savedCount === 0 && failedCount === 0) {
    return null
  }
  if (savedCount === 0) {
    return 'No se pudo guardar ninguna serie. Revisa las filas marcadas.'
  }
  const savedLabel = savedCount === 1 ? '1 serie guardada' : `${savedCount} series guardadas`
  if (failedCount === 0) {
    return savedLabel
  }
  const failedLabel =
    failedCount === 1
      ? '1 fila incompleta sin guardar'
      : `${failedCount} filas incompletas sin guardar`
  return `${savedLabel} · ${failedLabel}`
}
