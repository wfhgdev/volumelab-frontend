const STORAGE_KEY_PREFIX = 'volumelab:active-session'
const STORAGE_KEY_SUFFIX = 'pending-exercises'

function getStorageKey(sessionId: number): string {
  return `${STORAGE_KEY_PREFIX}:${sessionId}:${STORAGE_KEY_SUFFIX}`
}

function normalizeExerciseIds(ids: ReadonlyArray<unknown>): number[] {
  const seen = new Set<number>()
  const validIds: number[] = []

  for (const item of ids) {
    if (typeof item === 'number' && Number.isInteger(item) && item > 0 && !seen.has(item)) {
      seen.add(item)
      validIds.push(item)
    }
  }

  return validIds
}

export function readPendingExerciseIds(sessionId: number): number[] {
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(sessionId))
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    return normalizeExerciseIds(parsed)
  } catch {
    return []
  }
}

export function writePendingExerciseIds(
  sessionId: number,
  exerciseIds: ReadonlyArray<number>,
): void {
  try {
    const normalized = normalizeExerciseIds(exerciseIds)
    if (normalized.length === 0) {
      window.sessionStorage.removeItem(getStorageKey(sessionId))
      return
    }
    window.sessionStorage.setItem(getStorageKey(sessionId), JSON.stringify(normalized))
  } catch {
    return
  }
}

export function addPendingExerciseId(sessionId: number, exerciseId: number): void {
  if (!Number.isInteger(exerciseId) || exerciseId <= 0) {
    return
  }
  const existing = readPendingExerciseIds(sessionId)
  if (existing.includes(exerciseId)) {
    return
  }
  writePendingExerciseIds(sessionId, [...existing, exerciseId])
}

export function removePendingExerciseId(sessionId: number, exerciseId: number): void {
  const existing = readPendingExerciseIds(sessionId)
  if (!existing.includes(exerciseId)) {
    return
  }
  writePendingExerciseIds(
    sessionId,
    existing.filter((id) => id !== exerciseId),
  )
}

export function clearPendingExerciseIds(sessionId: number): void {
  try {
    window.sessionStorage.removeItem(getStorageKey(sessionId))
  } catch {
    return
  }
}
