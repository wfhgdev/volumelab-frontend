import { useCallback, useEffect, useRef, useState } from 'react'
import { getCurrentUser } from '@/services/authService'
import {
  fetchMuscleGroups,
  fetchMuscleWorkoutsByGroup,
  fetchPublicSessions,
  fetchPublicSessionsCount,
  fetchPublicWorkoutsCount,
  fetchSessionScoresBatch,
  fetchWorkouts,
  fetchWorkoutScoresBatch,
  isRequestCanceled,
} from '@/services/catalogService'
import {
  PUBLIC_EXERCISES_LIMIT,
  type CatalogTab,
  type ExerciseCatalogItem,
  type MuscleGroup,
  type PublicSession,
  type PublicSessionCatalogItem,
  type SessionScore,
  type Workout,
  type WorkoutScore,
} from '@/types/catalog'
import { filterPublicSessionsByQuery, filterWorkoutsByQuery } from '@/utils/catalogSearch'

const CATALOG_PAGE_SIZE = 20
const CATALOG_BATCH_LIMIT = 500
const FALLBACK_EXERCISES_ERROR = 'No se pudieron cargar los ejercicios.'
const FALLBACK_SESSIONS_ERROR = 'No se pudieron cargar las sesiones públicas.'

export type UseCatalogResult = {
  activeTab: CatalogTab
  setActiveTab: (tab: CatalogTab) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  muscleGroups: MuscleGroup[]
  selectedMuscleGroupId: number | null
  setSelectedMuscleGroupId: (muscleGroupId: number | null) => void
  exercises: ExerciseCatalogItem[]
  isLoadingExercises: boolean
  isLoadingMoreExercises: boolean
  hasMoreExercises: boolean
  exercisesError: string | null
  loadMoreExercises: () => void
  retryExercises: () => void
  publicSessions: PublicSessionCatalogItem[]
  isLoadingSessions: boolean
  isLoadingMoreSessions: boolean
  hasMoreSessions: boolean
  sessionsError: string | null
  loadMoreSessions: () => void
  retrySessions: () => void
  publicExercisesCount: number
  publicExercisesLimit: number
  publicSessionsCount: number
  publicSessionsLimit: number
}

function compareSpanishText(first: string, second: string): number {
  return first.localeCompare(second, 'es', { sensitivity: 'base' })
}

function sortByNameAlphabetically<T extends { name: string }>(items: T[]): T[] {
  return [...items].sort((first, second) => compareSpanishText(first.name, second.name))
}

function sortSessionsAlphabetically<T extends Pick<PublicSession, 'title'>>(sessions: T[]): T[] {
  return [...sessions].sort((first, second) =>
    compareSpanishText(first.title ?? 'Sesión sin título', second.title ?? 'Sesión sin título'),
  )
}

function extractErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }
  return fallbackMessage
}

function mergeUniqueById<T extends { id: number }>(existing: T[], incoming: T[]): T[] {
  const existingIds = new Set(existing.map((item) => item.id))
  const uniqueIncoming = incoming.filter((item) => !existingIds.has(item.id))
  return [...existing, ...uniqueIncoming]
}

async function fetchAllSortedWorkouts(signal: AbortSignal): Promise<Workout[]> {
  const collected: Workout[] = []
  let skip = 0

  while (true) {
    const batch = await fetchWorkouts(
      { skip, limit: CATALOG_BATCH_LIMIT, state: true },
      signal,
    )
    collected.push(...batch)
    if (batch.length < CATALOG_BATCH_LIMIT) {
      break
    }
    skip += batch.length
  }

  return sortByNameAlphabetically(collected)
}

async function fetchAllSortedPublicSessions(signal: AbortSignal): Promise<PublicSession[]> {
  const collected: PublicSession[] = []
  let skip = 0

  while (true) {
    const batch = await fetchPublicSessions(
      { skip, limit: CATALOG_BATCH_LIMIT },
      signal,
    )
    collected.push(...batch)
    if (batch.length < CATALOG_BATCH_LIMIT) {
      break
    }
    skip += batch.length
  }

  return sortSessionsAlphabetically(collected)
}

async function attachWorkoutScores(
  workouts: Workout[],
  scoresCache: Map<number, WorkoutScore | null>,
  signal: AbortSignal,
): Promise<ExerciseCatalogItem[]> {
  if (workouts.length === 0) {
    return []
  }

  const missingIds = workouts
    .map((workout) => workout.id)
    .filter((id) => !scoresCache.has(id))

  if (missingIds.length > 0) {
    const fetchedScores = await fetchWorkoutScoresBatch(missingIds, signal)
    for (const workoutId of missingIds) {
      scoresCache.set(workoutId, fetchedScores[workoutId] ?? null)
    }
  }

  return workouts.map((workout) => ({
    ...workout,
    score: scoresCache.get(workout.id) ?? null,
  }))
}

async function attachSessionScores(
  sessions: PublicSession[],
  scoresCache: Map<number, SessionScore | null>,
  signal: AbortSignal,
): Promise<PublicSessionCatalogItem[]> {
  if (sessions.length === 0) {
    return []
  }

  const missingIds = sessions
    .map((session) => session.id)
    .filter((id) => !scoresCache.has(id))

  if (missingIds.length > 0) {
    const fetchedScores = await fetchSessionScoresBatch(missingIds, signal)
    for (const sessionId of missingIds) {
      scoresCache.set(sessionId, fetchedScores[sessionId] ?? null)
    }
  }

  return sessions.map((session) => ({
    ...session,
    score: scoresCache.get(session.id) ?? null,
  }))
}

export function useCatalog(): UseCatalogResult {
  const [activeTab, setActiveTabState] = useState<CatalogTab>('exercises')
  const [searchQuery, setSearchQueryState] = useState<string>('')
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([])
  const [selectedMuscleGroupId, setSelectedMuscleGroupIdState] = useState<number | null>(null)

  const [exercises, setExercises] = useState<ExerciseCatalogItem[]>([])
  const [isLoadingExercises, setIsLoadingExercises] = useState<boolean>(true)
  const [isLoadingMoreExercises, setIsLoadingMoreExercises] = useState<boolean>(false)
  const [hasMoreExercises, setHasMoreExercises] = useState<boolean>(false)
  const [exercisesError, setExercisesError] = useState<string | null>(null)
  const [exercisesReloadKey, setExercisesReloadKey] = useState<number>(0)

  const [hasActivatedSessions, setHasActivatedSessions] = useState<boolean>(false)
  const [publicSessions, setPublicSessions] = useState<PublicSessionCatalogItem[]>([])
  const [isLoadingSessions, setIsLoadingSessions] = useState<boolean>(false)
  const [isLoadingMoreSessions, setIsLoadingMoreSessions] = useState<boolean>(false)
  const [hasMoreSessions, setHasMoreSessions] = useState<boolean>(false)
  const [sessionsError, setSessionsError] = useState<string | null>(null)
  const [sessionsReloadKey, setSessionsReloadKey] = useState<number>(0)

  const [publicExercisesCount, setPublicExercisesCount] = useState<number>(0)
  const [publicSessionsCount, setPublicSessionsCount] = useState<number>(0)

  const allSortedWorkoutsRef = useRef<Workout[] | null>(null)
  const muscleGroupWorkoutIdsRef = useRef<Map<number, Set<number>>>(new Map())
  const workoutScoresCacheRef = useRef<Map<number, WorkoutScore | null>>(new Map())
  const activeSortedWorkoutsRef = useRef<Workout[]>([])
  const exercisesOffsetRef = useRef<number>(0)

  const allSortedSessionsRef = useRef<PublicSession[] | null>(null)
  const sessionScoresCacheRef = useRef<Map<number, SessionScore | null>>(new Map())
  const activeSortedSessionsRef = useRef<PublicSession[]>([])
  const sessionsOffsetRef = useRef<number>(0)

  const exercisesMoreAbortRef = useRef<AbortController | null>(null)
  const sessionsMoreAbortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadMuscleGroups() {
      try {
        const groups = await fetchMuscleGroups(controller.signal)
        if (!controller.signal.aborted) {
          setMuscleGroups(sortByNameAlphabetically(groups))
        }
      } catch (error) {
        if (isRequestCanceled(error)) {
          return
        }
      }
    }

    void loadMuscleGroups()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadPublicQuota() {
      try {
        const user = await getCurrentUser(controller.signal)
        const [exercisesCount, sessionsCount] = await Promise.all([
          fetchPublicWorkoutsCount(user.id, controller.signal),
          fetchPublicSessionsCount(user.id, controller.signal),
        ])
        if (!controller.signal.aborted) {
          setPublicExercisesCount(exercisesCount)
          setPublicSessionsCount(sessionsCount)
        }
      } catch (error) {
        if (isRequestCanceled(error)) {
          return
        }
        if (!controller.signal.aborted) {
          setPublicExercisesCount(0)
          setPublicSessionsCount(0)
        }
      }
    }

    void loadPublicQuota()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadInitialExercises() {
      try {
        let allWorkouts = allSortedWorkoutsRef.current
        if (allWorkouts === null) {
          allWorkouts = await fetchAllSortedWorkouts(controller.signal)
          if (controller.signal.aborted) {
            return
          }
          allSortedWorkoutsRef.current = allWorkouts
        }

        let targetWorkouts = allWorkouts
        if (selectedMuscleGroupId !== null) {
          let matchingIds = muscleGroupWorkoutIdsRef.current.get(selectedMuscleGroupId)
          if (!matchingIds) {
            const relations = await fetchMuscleWorkoutsByGroup(
              selectedMuscleGroupId,
              controller.signal,
            )
            if (controller.signal.aborted) {
              return
            }
            matchingIds = new Set(relations.map((relation) => relation.workout_id))
            muscleGroupWorkoutIdsRef.current.set(selectedMuscleGroupId, matchingIds)
          }
          targetWorkouts = allWorkouts.filter((workout) => matchingIds.has(workout.id))
        }

        targetWorkouts = filterWorkoutsByQuery(targetWorkouts, searchQuery)
        activeSortedWorkoutsRef.current = targetWorkouts

        const firstSlice = targetWorkouts.slice(0, CATALOG_PAGE_SIZE)
        const items = await attachWorkoutScores(
          firstSlice,
          workoutScoresCacheRef.current,
          controller.signal,
        )
        if (controller.signal.aborted) {
          return
        }

        exercisesOffsetRef.current = firstSlice.length
        setExercises(items)
        setHasMoreExercises(firstSlice.length < targetWorkouts.length)
        setExercisesError(null)
        setIsLoadingExercises(false)
      } catch (error) {
        if (isRequestCanceled(error) || controller.signal.aborted) {
          return
        }
        setExercisesError(extractErrorMessage(error, FALLBACK_EXERCISES_ERROR))
        setIsLoadingExercises(false)
      }
    }

    void loadInitialExercises()

    return () => {
      controller.abort()
    }
  }, [selectedMuscleGroupId, searchQuery, exercisesReloadKey])

  useEffect(() => {
    if (!hasActivatedSessions) {
      return
    }

    const controller = new AbortController()

    async function loadInitialSessions() {
      try {
        let allSessions = allSortedSessionsRef.current
        if (allSessions === null) {
          allSessions = await fetchAllSortedPublicSessions(controller.signal)
          if (controller.signal.aborted) {
            return
          }
          allSortedSessionsRef.current = allSessions
        }

        const targetSessions = filterPublicSessionsByQuery(allSessions, searchQuery)
        activeSortedSessionsRef.current = targetSessions

        const firstSlice = targetSessions.slice(0, CATALOG_PAGE_SIZE)
        const items = await attachSessionScores(
          firstSlice,
          sessionScoresCacheRef.current,
          controller.signal,
        )
        if (controller.signal.aborted) {
          return
        }

        sessionsOffsetRef.current = firstSlice.length
        setPublicSessions(items)
        setHasMoreSessions(firstSlice.length < targetSessions.length)
        setSessionsError(null)
        setIsLoadingSessions(false)
      } catch (error) {
        if (isRequestCanceled(error) || controller.signal.aborted) {
          return
        }
        setSessionsError(extractErrorMessage(error, FALLBACK_SESSIONS_ERROR))
        setIsLoadingSessions(false)
      }
    }

    void loadInitialSessions()

    return () => {
      controller.abort()
    }
  }, [hasActivatedSessions, searchQuery, sessionsReloadKey])

  useEffect(() => {
    return () => {
      exercisesMoreAbortRef.current?.abort()
      sessionsMoreAbortRef.current?.abort()
    }
  }, [])

  const setActiveTab = useCallback(
    (tab: CatalogTab) => {
      setActiveTabState(tab)
      if (tab === 'public-sessions' && !hasActivatedSessions) {
        setHasActivatedSessions(true)
        setIsLoadingSessions(true)
        setSessionsError(null)
      }
    },
    [hasActivatedSessions],
  )

  const setSearchQuery = useCallback((query: string) => {
    exercisesMoreAbortRef.current?.abort()
    sessionsMoreAbortRef.current?.abort()
    setIsLoadingMoreExercises(false)
    setIsLoadingMoreSessions(false)
    setSearchQueryState(query)
  }, [])

  const setSelectedMuscleGroupId = useCallback(
    (muscleGroupId: number | null) => {
      if (muscleGroupId === selectedMuscleGroupId) {
        return
      }
      exercisesMoreAbortRef.current?.abort()
      activeSortedWorkoutsRef.current = []
      exercisesOffsetRef.current = 0
      setSelectedMuscleGroupIdState(muscleGroupId)
      setExercises([])
      setHasMoreExercises(false)
      setExercisesError(null)
      setIsLoadingMoreExercises(false)
      setIsLoadingExercises(true)
    },
    [selectedMuscleGroupId],
  )

  const loadMoreExercises = useCallback(() => {
    if (isLoadingExercises || isLoadingMoreExercises || !hasMoreExercises) {
      return
    }

    exercisesMoreAbortRef.current?.abort()
    const controller = new AbortController()
    exercisesMoreAbortRef.current = controller

    setIsLoadingMoreExercises(true)
    setExercisesError(null)

    async function fetchNextExercisesPage() {
      try {
        const targetWorkouts = activeSortedWorkoutsRef.current
        const nextSlice = targetWorkouts.slice(
          exercisesOffsetRef.current,
          exercisesOffsetRef.current + CATALOG_PAGE_SIZE,
        )
        const items = await attachWorkoutScores(
          nextSlice,
          workoutScoresCacheRef.current,
          controller.signal,
        )
        if (controller.signal.aborted) {
          return
        }
        exercisesOffsetRef.current += nextSlice.length
        setExercises((previous) => mergeUniqueById(previous, items))
        setHasMoreExercises(exercisesOffsetRef.current < targetWorkouts.length)
      } catch (error) {
        if (isRequestCanceled(error) || controller.signal.aborted) {
          return
        }
        setExercisesError(extractErrorMessage(error, FALLBACK_EXERCISES_ERROR))
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMoreExercises(false)
        }
      }
    }

    void fetchNextExercisesPage()
  }, [hasMoreExercises, isLoadingExercises, isLoadingMoreExercises])

  const retryExercises = useCallback(() => {
    exercisesMoreAbortRef.current?.abort()
    allSortedWorkoutsRef.current = null
    muscleGroupWorkoutIdsRef.current.clear()
    workoutScoresCacheRef.current.clear()
    activeSortedWorkoutsRef.current = []
    exercisesOffsetRef.current = 0
    setExercises([])
    setHasMoreExercises(false)
    setExercisesError(null)
    setIsLoadingMoreExercises(false)
    setIsLoadingExercises(true)
    setExercisesReloadKey((previous) => previous + 1)
  }, [])

  const loadMoreSessions = useCallback(() => {
    if (isLoadingSessions || isLoadingMoreSessions || !hasMoreSessions) {
      return
    }

    sessionsMoreAbortRef.current?.abort()
    const controller = new AbortController()
    sessionsMoreAbortRef.current = controller

    setIsLoadingMoreSessions(true)
    setSessionsError(null)

    async function fetchNextSessionsPage() {
      try {
        const targetSessions = activeSortedSessionsRef.current
        const nextSlice = targetSessions.slice(
          sessionsOffsetRef.current,
          sessionsOffsetRef.current + CATALOG_PAGE_SIZE,
        )
        const items = await attachSessionScores(
          nextSlice,
          sessionScoresCacheRef.current,
          controller.signal,
        )
        if (controller.signal.aborted) {
          return
        }
        sessionsOffsetRef.current += nextSlice.length
        setPublicSessions((previous) => mergeUniqueById(previous, items))
        setHasMoreSessions(sessionsOffsetRef.current < targetSessions.length)
      } catch (error) {
        if (isRequestCanceled(error) || controller.signal.aborted) {
          return
        }
        setSessionsError(extractErrorMessage(error, FALLBACK_SESSIONS_ERROR))
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMoreSessions(false)
        }
      }
    }

    void fetchNextSessionsPage()
  }, [hasMoreSessions, isLoadingMoreSessions, isLoadingSessions])

  const retrySessions = useCallback(() => {
    sessionsMoreAbortRef.current?.abort()
    allSortedSessionsRef.current = null
    sessionScoresCacheRef.current.clear()
    activeSortedSessionsRef.current = []
    sessionsOffsetRef.current = 0
    setPublicSessions([])
    setHasMoreSessions(false)
    setSessionsError(null)
    setIsLoadingMoreSessions(false)
    setIsLoadingSessions(true)
    setHasActivatedSessions(true)
    setSessionsReloadKey((previous) => previous + 1)
  }, [])

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    muscleGroups,
    selectedMuscleGroupId,
    setSelectedMuscleGroupId,
    exercises,
    isLoadingExercises,
    isLoadingMoreExercises,
    hasMoreExercises,
    exercisesError,
    loadMoreExercises,
    retryExercises,
    publicSessions,
    isLoadingSessions,
    isLoadingMoreSessions,
    hasMoreSessions,
    sessionsError,
    loadMoreSessions,
    retrySessions,
    publicExercisesCount,
    publicExercisesLimit: PUBLIC_EXERCISES_LIMIT,
    publicSessionsCount,
    publicSessionsLimit: PUBLIC_EXERCISES_LIMIT,
  }
}
