import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { isRequestCanceled } from '@/services/serviceHelper'
import { updateWorkoutSession } from '@/services/workoutSessionService'
import type { EditableSetRow, SessionExerciseGroup } from '@/types/activeSession'
import type { WorkoutSession } from '@/types/training'
import { validateSetRow } from '@/utils/activeSession'
import {
  countSavableRows,
  formatSaveSessionNotice,
  hasObservationChanged,
  isRowSavable,
  normalizeSessionObservation,
} from '@/utils/saveSessionSets'
import {
  BODYWEIGHT_REQUIRED_ERROR,
  persistWorkoutSet,
  resolveSessionBodyweight,
} from '@/utils/setPersistence'

type UseSaveSessionSetsParams = {
  session: WorkoutSession | null
  groups: ReadonlyArray<SessionExerciseGroup>
  canEdit: boolean
  canEditObservation: boolean
  observationDraft: string
  viewerIdRef: RefObject<number | null>
  onSessionUpdated: (updatedSession: WorkoutSession) => void
  onObservationSaved: (updatedSession: WorkoutSession) => void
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
  canEditObservation,
  observationDraft,
  viewerIdRef,
  onSessionUpdated,
  onObservationSaved,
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

  const savableRowCount = useMemo(() => (canEdit ? countSavableRows(groups) : 0), [canEdit, groups])
  const isObservationDirty = Boolean(
    canEditObservation && session && hasObservationChanged(observationDraft, session.observation),
  )
  const hasUnsavedChanges = savableRowCount > 0 || isObservationDirty

  const saveAllSets = useCallback(async (): Promise<string | null> => {
    if (!session || (!canEdit && !canEditObservation) || isSavingAll) {
      return null
    }

    const sortedGroups = canEdit
      ? [...groups]
          .sort((first, second) => first.exerciseOrder - second.exerciseOrder)
          .filter((group) => group.sets.some(isRowSavable))
      : []

    const shouldSaveObservation =
      canEditObservation && hasObservationChanged(observationDraft, session.observation)

    if (sortedGroups.length === 0 && !shouldSaveObservation) {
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
    let observationSaved = false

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
                rirInput: result.savedSet.rir === null ? '' : String(result.savedSet.rir),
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

      if (shouldSaveObservation) {
        try {
          const updatedSession = await updateWorkoutSession(
            activeSession.id,
            { observation: normalizeSessionObservation(observationDraft) },
            { signal },
          )
          if (signal.aborted) {
            return null
          }
          activeSession = updatedSession
          onObservationSaved(updatedSession)
          observationSaved = true
        } catch (err) {
          if (isRequestCanceled(err) || signal.aborted) {
            return null
          }
          setSaveAllError(
            err instanceof Error
              ? err.message
              : 'No se pudieron guardar los comentarios de la sesión.',
          )
        }
      }

      return formatSaveSessionNotice(savedCount, failedCount, observationSaved)
    } finally {
      if (!signal.aborted) {
        setIsSavingAll(false)
      }
    }
  }, [
    canEdit,
    canEditObservation,
    groups,
    isSavingAll,
    observationDraft,
    onObservationSaved,
    onSessionUpdated,
    onUpdateRow,
    session,
    viewerIdRef,
  ])

  return {
    saveAllSets,
    isSavingAll,
    saveAllError,
    savableRowCount,
    hasUnsavedChanges,
  }
}
