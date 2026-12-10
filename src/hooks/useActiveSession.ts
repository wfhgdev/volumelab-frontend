import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getCurrentUser } from '@/services/authService'
import { getMesocycle } from '@/services/mesocycleService'
import { getErrorStatus, isRequestCanceled } from '@/services/serviceHelper'
import { getTrainingWeek } from '@/services/trainingWeekService'
import { listWeightHistory } from '@/services/weightHistoryService'
import { getWorkout } from '@/services/workoutService'
import {
  createWorkoutSession,
  findLatestOpenSession,
  getWorkoutSession,
  updateWorkoutSession,
} from '@/services/workoutSessionService'
import {
  deleteWorkoutSet,
  listSessionSets,
  updateWorkoutSet,
} from '@/services/workoutSetService'
import { useSaveSessionSets } from '@/hooks/useSaveSessionSets'
import type {
  ActiveSessionViewData,
  EditableSetRow,
  SessionExerciseGroup,
  SessionSubtitleInfo,
  SetEditableField,
} from '@/types/activeSession'
import type { Workout } from '@/types/catalog'
import type { WorkoutSession, WorkoutSet } from '@/types/training'
import {
  canEditSession,
  canEditSessionObservation,
  canViewSession,
  createUnavailableSessionWorkout,
} from '@/utils/sessionNavigation'
import { hasObservationChanged, normalizeSessionObservation } from '@/utils/saveSessionSets'
import {
  appendExerciseDraftGroup,
  createDraftSetRow,
  getLatestBodyweightKg,
  getLocalTodayIsoDate,
  groupSetsByExercise,
  validateSetRow,
} from '@/utils/activeSession'
import {
  addPendingExerciseId,
  clearPendingExerciseIds,
  readPendingExerciseIds,
  removePendingExerciseId,
  writePendingExerciseIds,
} from '@/utils/activeSessionStorage'
import { persistWorkoutSet } from '@/utils/setPersistence'

const WEIGHT_HISTORY_LIMIT = 100
const DEFAULT_SESSION_TITLE = 'Sesión de entrenamiento'

type UseActiveSessionParams = {
  initialSessionId?: number
  initialExerciseId?: number
  onConsumeLocationState: (sessionId: number) => void
}

type ResolvedActiveSessionState = {
  key: string
  data: ActiveSessionViewData | null
  error: string | null
  isNotFound: boolean
}

async function resolveSubtitleInfo(
  weekId: number | null,
  signal: AbortSignal,
): Promise<SessionSubtitleInfo | null> {
  if (weekId === null) {
    return null
  }
  try {
    const week = await getTrainingWeek(weekId, { signal })
    const mesocycle = await getMesocycle(week.mesocycle_id, { signal })
    return {
      weekOrder: week.week_order,
      mesocycleName: mesocycle.name,
    }
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    return null
  }
}

async function createOpenSessionForUser(userId: number): Promise<WorkoutSession> {
  const weights = await listWeightHistory({ user_id: userId, limit: WEIGHT_HISTORY_LIMIT })
  const latestWeight = getLatestBodyweightKg(weights)

  return createWorkoutSession({
    title: DEFAULT_SESSION_TITLE,
    session_date: getLocalTodayIsoDate(),
    public: false,
    status: 'ABIERTO',
    week_id: null,
    current_bodyweight_kg: latestWeight,
  })
}

async function loadWorkoutsMap(
  exerciseIds: ReadonlyArray<number>,
  optionalIds: ReadonlyArray<number>,
  signal: AbortSignal,
  readOnlySets?: ReadonlyArray<WorkoutSet>,
): Promise<Map<number, Workout>> {
  const requiredSet = new Set(exerciseIds)
  const requiredUnique = Array.from(requiredSet)
  const optionalUnique = Array.from(new Set(optionalIds)).filter((id) => !requiredSet.has(id))

  const [requiredWorkouts, optionalResults] = await Promise.all([
    Promise.all(
      requiredUnique.map(async (id) => {
        try {
          return await getWorkout(id, { signal })
        } catch (error) {
          if (readOnlySets && getErrorStatus(error) === 404) {
            return createUnavailableSessionWorkout(id, readOnlySets)
          }
          throw error
        }
      }),
    ),
    Promise.allSettled(optionalUnique.map((id) => getWorkout(id, { signal }))),
  ])

  const map = new Map<number, Workout>(requiredWorkouts.map((workout) => [workout.id, workout]))
  for (const result of optionalResults) {
    if (result.status === 'fulfilled') {
      map.set(result.value.id, result.value)
    } else if (isRequestCanceled(result.reason)) {
      throw result.reason
    }
  }
  return map
}

function updateGroupRow(
  groups: ReadonlyArray<SessionExerciseGroup>,
  exerciseId: number,
  localKey: string,
  updater: (row: EditableSetRow) => EditableSetRow,
): SessionExerciseGroup[] {
  return groups.map((group) => {
    if (group.exerciseId !== exerciseId) {
      return group
    }
    return {
      ...group,
      sets: group.sets.map((row) => (row.localKey === localKey ? updater(row) : row)),
    }
  })
}

export function useActiveSession({
  initialSessionId,
  initialExerciseId,
  onConsumeLocationState,
}: UseActiveSessionParams) {
  const [reloadToken, setReloadToken] = useState(0)
  const [resolved, setResolved] = useState<ResolvedActiveSessionState | null>(null)
  const [scrollTargetExerciseId, setScrollTargetExerciseId] = useState<number | null>(null)
  const [isStartingSession, setIsStartingSession] = useState(false)
  const [startSessionError, setStartSessionError] = useState<string | null>(null)
  const [visibilityError, setVisibilityError] = useState<string | null>(null)
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false)
  const [isClosingSession, setIsClosingSession] = useState(false)
  const [closeSessionError, setCloseSessionError] = useState<string | null>(null)

  const pendingExerciseIdRef = useRef<number | null>(initialExerciseId ?? null)
  const autoCreatePromiseRef = useRef<Promise<WorkoutSession> | null>(null)
  const currentUserIdRef = useRef<number | null>(null)
  const onConsumeRef = useRef(onConsumeLocationState)

  useEffect(() => {
    onConsumeRef.current = onConsumeLocationState
  }, [onConsumeLocationState])

  useEffect(() => {
    if (initialExerciseId !== undefined) {
      pendingExerciseIdRef.current = initialExerciseId
    }
  }, [initialExerciseId])

  const loadKey = `${initialSessionId ?? 'open'}:${reloadToken}`

  const reload = useCallback(() => {
    setStartSessionError(null)
    setVisibilityError(null)
    setCloseSessionError(null)
    setReloadToken((prev) => prev + 1)
  }, [])

  const clearScrollTarget = useCallback(() => {
    setScrollTargetExerciseId(null)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const currentKey = loadKey

    async function loadActiveSession() {
      try {
        if (initialSessionId !== undefined && (!Number.isSafeInteger(initialSessionId) || initialSessionId < 1)) {
          setResolved({ key: currentKey, data: null, error: null, isNotFound: true })
          return
        }
        const user = await getCurrentUser({ signal })
        currentUserIdRef.current = user.id

        let targetSession: WorkoutSession | null = null

        if (initialSessionId !== undefined) {
          const fetchedSession = await getWorkoutSession(initialSessionId, { signal })
          if (!canViewSession(fetchedSession, user.id)) {
            setResolved({
              key: currentKey,
              data: null,
              error: null,
              isNotFound: true,
            })
            return
          }
          targetSession = fetchedSession
        } else {
          targetSession = await findLatestOpenSession(user.id, { signal })
          if (!targetSession && pendingExerciseIdRef.current !== null) {
            if (signal.aborted) {
              return
            }
            if (!autoCreatePromiseRef.current) {
              autoCreatePromiseRef.current = createOpenSessionForUser(user.id).catch((err) => {
                autoCreatePromiseRef.current = null
                throw err
              })
            }
            targetSession = await autoCreatePromiseRef.current
          }
        }

        if (signal.aborted) {
          return
        }

        if (!targetSession) {
          setResolved({
            key: currentKey,
            data: null,
            error: null,
            isNotFound: false,
          })
          return
        }

        const isEditable = canEditSession(targetSession, user.id)
        const [subtitleInfo, sets] = await Promise.all([
          targetSession.user_id === user.id ? resolveSubtitleInfo(targetSession.week_id, signal) : Promise.resolve(null),
          listSessionSets(targetSession.id, signal),
        ])

        const exerciseIds = sets.map((item) => item.exercise_id)
        const pendingExerciseId = pendingExerciseIdRef.current
        const isOpenSession = targetSession.status === 'ABIERTO'
        if (
          pendingExerciseId !== null &&
          isOpenSession &&
          isEditable &&
          !exerciseIds.includes(pendingExerciseId)
        ) {
          exerciseIds.push(pendingExerciseId)
        }

        const storedPendingIds = isOpenSession && isEditable ? readPendingExerciseIds(targetSession.id) : []
        const workoutsById = await loadWorkoutsMap(
          exerciseIds,
          storedPendingIds,
          signal,
          isEditable ? undefined : sets,
        )
        if (signal.aborted) {
          return
        }

        let groups = groupSetsByExercise(sets, workoutsById)
        const savedExerciseIds = new Set(groups.map((group) => group.exerciseId))
        let targetScrollId: number | null = null

        if (isOpenSession && isEditable && storedPendingIds.length > 0) {
          const validRemainingPendingIds: number[] = []
          for (const storedId of storedPendingIds) {
            if (savedExerciseIds.has(storedId)) {
              continue
            }
            const storedWorkout = workoutsById.get(storedId)
            if (storedWorkout) {
              groups = appendExerciseDraftGroup(groups, storedWorkout)
              validRemainingPendingIds.push(storedId)
            }
          }
          writePendingExerciseIds(targetSession.id, validRemainingPendingIds)
        }

        if (pendingExerciseId !== null && isEditable) {
          const alreadyInSession = groups.some((group) => group.exerciseId === pendingExerciseId)
          if (alreadyInSession) {
            targetScrollId = pendingExerciseId
          } else {
            const addedWorkout = workoutsById.get(pendingExerciseId)
            if (addedWorkout) {
              groups = appendExerciseDraftGroup(groups, addedWorkout)
              addPendingExerciseId(targetSession.id, pendingExerciseId)
              targetScrollId = pendingExerciseId
            }
          }
          pendingExerciseIdRef.current = null
          autoCreatePromiseRef.current = null
          onConsumeRef.current(targetSession.id)
        }

        setResolved({
          key: currentKey,
          data: {
            viewerId: user.id,
            session: targetSession,
            subtitleInfo,
            groups,
            observationDraft: targetSession.observation ?? '',
          },
          error: null,
          isNotFound: false,
        })
        if (targetScrollId !== null) {
          setScrollTargetExerciseId(targetScrollId)
        }
      } catch (error) {
        if (isRequestCanceled(error) || signal.aborted) {
          return
        }
        if (getErrorStatus(error) === 404) {
          setResolved({
            key: currentKey,
            data: null,
            error: null,
            isNotFound: true,
          })
          return
        }
        setResolved({
          key: currentKey,
          data: null,
          error:
            error instanceof Error
              ? error.message
              : 'No se pudo cargar la sesión activa.',
          isNotFound: false,
        })
      }
    }

    void loadActiveSession()

    return () => {
      controller.abort()
    }
  }, [initialSessionId, loadKey])

  const activeResolved = resolved?.key === loadKey ? resolved : null
  const isLoading = activeResolved === null
  const error = activeResolved?.error ?? null
  const isNotFound = activeResolved?.isNotFound ?? false
  const session = activeResolved?.data?.session ?? null
  const viewerId = activeResolved?.data?.viewerId ?? null
  const isReadOnly = session !== null && !canEditSession(session, viewerId)
  const canEditObservation = session !== null && canEditSessionObservation(session, viewerId)
  const subtitleInfo = activeResolved?.data?.subtitleInfo ?? null
  const observationDraft = activeResolved?.data?.observationDraft ?? ''
  const groups = useMemo(
    () => activeResolved?.data?.groups ?? [],
    [activeResolved],
  )

  const startSession = useCallback(async () => {
    if (isStartingSession || initialSessionId !== undefined) {
      return
    }
    setStartSessionError(null)
    setIsStartingSession(true)

    try {
      const userId = currentUserIdRef.current ?? (await getCurrentUser()).id
      currentUserIdRef.current = userId
      const created = await createOpenSessionForUser(userId)
      setResolved({
        key: loadKey,
        data: {
          viewerId: userId,
          session: created,
          subtitleInfo: null,
          groups: [],
          observationDraft: created.observation ?? '',
        },
        error: null,
        isNotFound: false,
      })
    } catch (err) {
      setStartSessionError(
        err instanceof Error ? err.message : 'No se pudo iniciar la sesión.',
      )
    } finally {
      setIsStartingSession(false)
    }
  }, [initialSessionId, isStartingSession, loadKey])

  const toggleVisibility = useCallback(
    async (nextPublic: boolean) => {
      if (!session || !canEditSession(session, currentUserIdRef.current) || isUpdatingVisibility) {
        return
      }
      if (session.public === nextPublic) {
        return
      }

      const previousPublic = session.public
      setVisibilityError(null)
      setIsUpdatingVisibility(true)
      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              session: { ...current.data.session, public: nextPublic },
            },
          }
          : current,
      )

      try {
        const updated = await updateWorkoutSession(session.id, { public: nextPublic })
        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                session: updated,
              },
            }
            : current,
        )
      } catch (err) {
        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                session: { ...current.data.session, public: previousPublic },
              },
            }
            : current,
        )
        setVisibilityError(
          err instanceof Error
            ? err.message
            : 'No se pudo actualizar la visibilidad de la sesión.',
        )
      } finally {
        setIsUpdatingVisibility(false)
      }
    },
    [isUpdatingVisibility, loadKey, session],
  )

  const updateSetField = useCallback(
    (exerciseId: number, localKey: string, field: SetEditableField, value: string) => {
      setResolved((current) => {
        if (!current || current.key !== loadKey || !current.data || !canEditSession(current.data.session, currentUserIdRef.current)) {
          return current
        }
        return {
          ...current,
          data: {
            ...current.data,
            groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
              ...row,
              [field]: value,
              isDirty: true,
              error: null,
            })),
          },
        }
      })
    },
    [loadKey],
  )

  const toggleSetComplete = useCallback(
    async (exerciseId: number, localKey: string) => {
      if (!session || !canEditSession(session, currentUserIdRef.current)) {
        return
      }

      const targetGroup = groups.find((group) => group.exerciseId === exerciseId)
      const targetRow = targetGroup?.sets.find((row) => row.localKey === localKey)
      if (!targetGroup || !targetRow || targetRow.isSaving) {
        return
      }

      if (targetRow.completed) {
        if (targetRow.id === null) {
          return
        }
        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                  ...row,
                  isSaving: true,
                  error: null,
                })),
              },
            }
            : current,
        )

        try {
          const updated = await updateWorkoutSet(targetRow.id, { completed: false })
          setResolved((current) =>
            current && current.key === loadKey && current.data
              ? {
                ...current,
                data: {
                  ...current.data,
                  groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                    ...row,
                    completed: updated.completed,
                    isSaving: false,
                    error: null,
                  })),
                },
              }
              : current,
          )
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'No se pudo actualizar la serie.'
          setResolved((current) =>
            current && current.key === loadKey && current.data
              ? {
                ...current,
                data: {
                  ...current.data,
                  groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                    ...row,
                    isSaving: false,
                    error: message,
                  })),
                },
              }
              : current,
          )
        }
        return
      }

      const validation = validateSetRow(targetRow, targetGroup.workout)
      if (!validation.isValid) {
        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                  ...row,
                  error: validation.error,
                })),
              },
            }
            : current,
        )
        return
      }

      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                ...row,
                isSaving: true,
                error: null,
              })),
            },
          }
          : current,
      )

      try {
        const userId = currentUserIdRef.current ?? session.user_id
        const result = await persistWorkoutSet({
          session,
          workout: targetGroup.workout,
          row: targetRow,
          payload: validation.payload,
          completed: true,
          userId,
        })

        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                session: result.session,
                groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                  ...row,
                  id: result.savedSet.id,
                  rirInput: result.savedSet.rir === null ? '' : String(result.savedSet.rir),
                  completed: result.savedSet.completed,
                  isSaving: false,
                  isDirty: false,
                  error: null,
                })),
              },
            }
            : current,
        )
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'No se pudo guardar la serie.'
        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                  ...row,
                  isSaving: false,
                  error: message,
                })),
              },
            }
            : current,
        )
      }
    },
    [groups, loadKey, session],
  )

  const addDraftSet = useCallback(
    (exerciseId: number) => {
      if (!session || !canEditSession(session, currentUserIdRef.current)) {
        return
      }
      setResolved((current) => {
        if (!current || current.key !== loadKey || !current.data) {
          return current
        }
        return {
          ...current,
          data: {
            ...current.data,
            groups: current.data.groups.map((group) => {
              if (group.exerciseId !== exerciseId) {
                return group
              }
              const lastRow = group.sets.at(-1)
              const nextSetNumber = (lastRow?.setNumber ?? 0) + 1
              const newRow = createDraftSetRow(
                exerciseId,
                group.exerciseOrder,
                nextSetNumber,
                lastRow?.weightInput ?? '',
              )
              return {
                ...group,
                sets: [...group.sets, newRow],
              }
            }),
          },
        }
      })
    },
    [loadKey, session],
  )

  const deleteLastSet = useCallback(
    async (exerciseId: number) => {
      if (!session || !canEditSession(session, currentUserIdRef.current)) {
        return
      }
      const targetGroup = groups.find((group) => group.exerciseId === exerciseId)
      const lastRow = targetGroup?.sets.at(-1)
      if (!targetGroup || !lastRow || lastRow.isSaving) {
        return
      }

      if (lastRow.id !== null) {
        setResolved((current) =>
          current && current.key === loadKey && current.data
            ? {
              ...current,
              data: {
                ...current.data,
                groups: updateGroupRow(
                  current.data.groups,
                  exerciseId,
                  lastRow.localKey,
                  (row) => ({
                    ...row,
                    isSaving: true,
                    error: null,
                  }),
                ),
              },
            }
            : current,
        )

        try {
          await deleteWorkoutSet(lastRow.id)
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'No se pudo eliminar la serie.'
          setResolved((current) =>
            current && current.key === loadKey && current.data
              ? {
                ...current,
                data: {
                  ...current.data,
                  groups: updateGroupRow(
                    current.data.groups,
                    exerciseId,
                    lastRow.localKey,
                    (row) => ({
                      ...row,
                      isSaving: false,
                      error: message,
                    }),
                  ),
                },
              }
              : current,
          )
          return
        }
      }

      if (targetGroup.sets.length <= 1) {
        removePendingExerciseId(session.id, exerciseId)
      }

      setResolved((current) => {
        if (!current || current.key !== loadKey || !current.data) {
          return current
        }
        const nextGroups = current.data.groups
          .map((group) => {
            if (group.exerciseId !== exerciseId) {
              return group
            }
            return {
              ...group,
              sets: group.sets.slice(0, -1),
            }
          })
          .filter((group) => group.sets.length > 0)

        return {
          ...current,
          data: {
            ...current.data,
            groups: nextGroups,
          },
        }
      })
    },
    [groups, loadKey, session],
  )

  const closeSession = useCallback(async (): Promise<boolean> => {
    if (!session || !canEditSession(session, currentUserIdRef.current) || isClosingSession) {
      return false
    }
    setCloseSessionError(null)
    setIsClosingSession(true)

    try {
      await updateWorkoutSession(session.id, {
        status: 'CERRADO',
        closed_at: new Date().toISOString(),
        ...(hasObservationChanged(observationDraft, session.observation)
          ? { observation: normalizeSessionObservation(observationDraft) }
          : {}),
      })
      clearPendingExerciseIds(session.id)
      return true
    } catch (err) {
      setCloseSessionError(
        err instanceof Error ? err.message : 'No se pudo cerrar la sesión.',
      )
      return false
    } finally {
      setIsClosingSession(false)
    }
  }, [isClosingSession, observationDraft, session])

  const addExercise = useCallback(
    (workout: Workout): 'added' | 'duplicate' | 'closed' => {
      if (!canEditSession(session, currentUserIdRef.current)) {
        return 'closed'
      }
      if (groups.some((group) => group.exerciseId === workout.id)) {
        setScrollTargetExerciseId(workout.id)
        return 'duplicate'
      }
      addPendingExerciseId(session.id, workout.id)
      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              groups: appendExerciseDraftGroup(current.data.groups, workout),
            },
          }
          : current,
      )
      setScrollTargetExerciseId(workout.id)
      return 'added'
    },
    [groups, loadKey, session],
  )

  const applySessionMetadata = useCallback(
    (updatedSession: WorkoutSession, nextSubtitleInfo: SessionSubtitleInfo | null) => {
      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              session: updatedSession,
              subtitleInfo: nextSubtitleInfo,
            },
          }
          : current,
      )
    },
    [loadKey],
  )

  const handleSessionUpdated = useCallback(
    (updatedSession: WorkoutSession) => {
      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              session: updatedSession,
            },
          }
          : current,
      )
    },
    [loadKey],
  )

  const handleUpdateRow = useCallback(
    (exerciseId: number, localKey: string, patch: Partial<EditableSetRow>) => {
      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              groups: updateGroupRow(current.data.groups, exerciseId, localKey, (row) => ({
                ...row,
                ...patch,
              })),
            },
          }
          : current,
      )
    },
    [loadKey],
  )

  const updateObservationDraft = useCallback(
    (value: string) => {
      setResolved((current) => {
        if (
          !current ||
          current.key !== loadKey ||
          !current.data ||
          !canEditSessionObservation(current.data.session, currentUserIdRef.current)
        ) {
          return current
        }
        return {
          ...current,
          data: {
            ...current.data,
            observationDraft: value,
          },
        }
      })
    },
    [loadKey],
  )

  const handleObservationSaved = useCallback(
    (updatedSession: WorkoutSession) => {
      setResolved((current) =>
        current && current.key === loadKey && current.data
          ? {
            ...current,
            data: {
              ...current.data,
              session: updatedSession,
              observationDraft: updatedSession.observation ?? '',
            },
          }
          : current,
      )
    },
    [loadKey],
  )

  const { saveAllSets, isSavingAll, saveAllError, savableRowCount, hasUnsavedChanges } =
    useSaveSessionSets({
      session,
      groups,
      canEdit: Boolean(session && !isReadOnly),
      canEditObservation,
      observationDraft,
      viewerIdRef: currentUserIdRef,
      onSessionUpdated: handleSessionUpdated,
      onObservationSaved: handleObservationSaved,
      onUpdateRow: handleUpdateRow,
    })

  return {
    session,
    isReadOnly,
    canEditObservation,
    observationDraft,
    subtitleInfo,
    groups,
    isLoading,
    error,
    isNotFound,
    scrollTargetExerciseId,
    clearScrollTarget,
    isStartingSession,
    startSessionError,
    visibilityError,
    isUpdatingVisibility,
    isClosingSession,
    closeSessionError,
    isSavingAll,
    saveAllError,
    savableRowCount,
    hasUnsavedChanges,
    reload,
    startSession,
    toggleVisibility,
    addExercise,
    applySessionMetadata,
    updateObservationDraft,
    updateSetField,
    toggleSetComplete,
    saveAllSets,
    addDraftSet,
    deleteLastSet,
    closeSession,
  }
}
