import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { isRequestCanceled } from '@/services/serviceHelper'
import type { EditableSetRow, SessionExerciseGroup } from '@/types/activeSession'
import type { WorkoutSession } from '@/types/training'
import { validateSetRow } from '@/utils/activeSession'
import { countSavableRows, formatSaveAllNotice, isRowSavable } from '@/utils/saveSessionSets'
import {
  BODYWEIGHT_REQUIRED_ERROR,
  persistWorkoutSet,
  resolveSessionBodyweight,
} from '@/utils/setPersistence'

type UseSaveSessionSetsParams = {
  session: WorkoutSession | null
  groups: ReadonlyArray<SessionExerciseGroup>
  canEdit: boolean
  viewerIdRef: RefObject<number | null>
  onSessionUpdated: (updatedSession: WorkoutSession) => void
  onUpdateRow: (
    exerciseId: number,
    localKey: string,
    patch: Partial<EditableSetRow>,
  ) => void
}

export function useSaveSessionSets({
  session,
  groups,
  canEdit,
  viewerIdRef,
  onSessionUpdated,
  onUpdateRow,
}: UseSaveSessionSetsParams) {
  const [isSavingAll, setIsSavingAll] = useState(false)
  const [saveAllError, setSaveAllError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const savableRowCount = useMemo(() => countSavableRows(groups), [groups])

  const saveAllSets = useCallback(async (): Promise<string | null> => {
    if (!session || !canEdit || isSavingAll) {
      return null
    }

    const sortedGroups = [...groups]
      .sort((first, second) => first.exerciseOrder - second.exerciseOrder)
      .filter((group) => group.sets.some(isRowSavable))

    if (sortedGroups.length === 0) {
      return null
    }

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller
    const { signal } = controller

    setSaveAllError(null)
    setIsSavingAll(true)

    let activeSession = session
    let bodyweightError: string | null = null
    const userId = viewerIdRef.current ?? session.user_id

    const needsBodyweight =
      activeSession.current_bodyweight_kg === null &&
      sortedGroups.some((group) => group.workout.is_bodyweight)

    if (needsBodyweight) {
      try {
        activeSession = await resolveSessionBodyweight({
          session: activeSession,
          userId,
          signal,
        })
        if (signal.aborted) {
          return null
        }
        onSessionUpdated(activeSession)
      } catch (err) {
        if (isRequestCanceled(err) || signal.aborted) {
          return null
        }
        bodyweightError =
          err instanceof Error ? err.message : BODYWEIGHT_REQUIRED_ERROR
        setSaveAllError(bodyweightError)
      }
    }

    let savedCount = 0
    let failedCount = 0

    try {
      await Promise.all(
        sortedGroups.map(async (group) => {
          const sortedRows = [...group.sets].sort(
            (first, second) => first.setNumber - second.setNumber,
          )

          for (const row of sortedRows) {
            if (signal.aborted) {
              return
            }
            if (!isRowSavable(row)) {
              continue
            }

            if (group.workout.is_bodyweight && activeSession.current_bodyweight_kg === null) {
              for (const pendingRow of sortedRows) {
                if (isRowSavable(pendingRow)) {
                  onUpdateRow(group.exerciseId, pendingRow.localKey, {
                    isSaving: false,
                    error: bodyweightError ?? BODYWEIGHT_REQUIRED_ERROR,
                  })
                  failedCount += 1
                }
              }
              break
            }

            const validation = validateSetRow(row, group.workout)
            if (!validation.isValid) {
              onUpdateRow(group.exerciseId, row.localKey, {
                error: validation.error,
              })
              failedCount += 1
              break
            }

            onUpdateRow(group.exerciseId, row.localKey, {
              isSaving: true,
              error: null,
            })

            try {
              const result = await persistWorkoutSet({
                session: activeSession,
                workout: group.workout,
                row,
                payload: validation.payload,
                completed: row.id === null ? false : row.completed,
                userId,
                resolveBodyweight: false,
                signal,
              })

              if (signal.aborted) {
                return
              }

              activeSession = result.session
              onUpdateRow(group.exerciseId, row.localKey, {
                id: result.savedSet.id,
                savedRir: result.savedSet.rir,
                completed: result.savedSet.completed,
                isSaving: false,
                isDirty: false,
                error: null,
              })
              savedCount += 1
            } catch (err) {
              if (isRequestCanceled(err) || signal.aborted) {
                return
              }
              onUpdateRow(group.exerciseId, row.localKey, {
                isSaving: false,
                error:
                  err instanceof Error ? err.message : 'No se pudo guardar la serie.',
              })
              failedCount += 1
              break
            }
          }
        }),
      )

      if (signal.aborted) {
        return null
      }

      return formatSaveAllNotice(savedCount, failedCount)
    } finally {
      if (!signal.aborted) {
        setIsSavingAll(false)
      }
    }
  }, [canEdit, groups, isSavingAll, onSessionUpdated, onUpdateRow, session, viewerIdRef])

  return {
    saveAllSets,
    isSavingAll,
    saveAllError,
    savableRowCount,
  }
}
