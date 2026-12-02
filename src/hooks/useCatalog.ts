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
  type PublicSessionCatalogItem,
  type Workout,
} from '@/types/catalog'

const CATALOG_PAGE_SIZE = 20
const WORKOUTS_BATCH_LIMIT = 500
const FALLBACK_EXERCISES_ERROR = 'No se pudieron cargar los ejercicios.'
const FALLBACK_SESSIONS_ERROR = 'No se pudieron cargar las sesiones públicas.'

export type UseCatalogResult = {
  activeTab: CatalogTab
  setActiveTab: (tab: CatalogTab) => void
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

function sortSessionsAlphabetically(
  sessions: PublicSessionCatalogItem[],
): PublicSessionCatalogItem[] {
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
      { skip, limit: WORKOUTS_BATCH_LIMIT, state: true },
      signal,
    )
    collected.push(...batch)
    if (batch.length < WORKOUTS_BATCH_LIMIT) {
      break
    }
    skip += batch.length
  }

  return sortByNameAlphabetically(collected)
}

async function attachWorkoutScores(
  workouts: Workout[],
  signal: AbortSignal,
): Promise<ExerciseCatalogItem[]> {
  if (workouts.length === 0) {
    return []
  }

  const scores = await fetchWorkoutScoresBatch(
    workouts.map((workout) => workout.id),
    signal,
  )

  return workouts.map((workout) => ({
    ...workout,
    score: scores[workout.id] ?? null,
  }))
}

async function fetchPublicSessionsPage(
  skip: number,
  signal: AbortSignal,
): Promise<{ items: PublicSessionCatalogItem[]; fetchedCount: number; hasMore: boolean }> {
  const sessions = await fetchPublicSessions(
    { skip, limit: CATALOG_PAGE_SIZE },
    signal,
  )
  const scores = await fetchSessionScoresBatch(
    sessions.map((session) => session.id),
    signal,
  )
  const items = sortSessionsAlphabetically(
    sessions.map((session) => ({
      ...session,
      score: scores[session.id] ?? null,
    })),
  )

  return {
    items,
    fetchedCount: sessions.length,
    hasMore: sessions.length === CATALOG_PAGE_SIZE,
  }
}

export function useCatalog(): UseCatalogResult {
  const [activeTab, setActiveTabState] = useState<CatalogTab>('exercises')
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
  const activeSortedWorkoutsRef = useRef<Workout[]>([])
  const exercisesOffsetRef = useRef<number>(0)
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
          const relations = await fetchMuscleWorkoutsByGroup(
            selectedMuscleGroupId,
            controller.signal,
          )
          if (controller.signal.aborted) {
            return
          }
          const matchingIds = new Set(relations.map((relation) => relation.workout_id))
          targetWorkouts = allWorkouts.filter((workout) => matchingIds.has(workout.id))
        }

        activeSortedWorkoutsRef.current = targetWorkouts
        const firstSlice = targetWorkouts.slice(0, CATALOG_PAGE_SIZE)
        const items = await attachWorkoutScores(firstSlice, controller.signal)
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
  }, [selectedMuscleGroupId, exercisesReloadKey])

  useEffect(() => {
    if (!hasActivatedSessions) {
      return
    }

    const controller = new AbortController()

    async function loadInitialSessions() {
      try {
        const page = await fetchPublicSessionsPage(0, controller.signal)
        if (controller.signal.aborted) {
          return
        }
        sessionsOffsetRef.current = page.fetchedCount
        setPublicSessions(page.items)
        setHasMoreSessions(page.hasMore)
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
  }, [hasActivatedSessions, sessionsReloadKey])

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
        const items = await attachWorkoutScores(nextSlice, controller.signal)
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
        const page = await fetchPublicSessionsPage(
          sessionsOffsetRef.current,
          controller.signal,
        )
        if (controller.signal.aborted) {
          return
        }
        sessionsOffsetRef.current += page.fetchedCount
        setPublicSessions((previous) =>
          sortSessionsAlphabetically(mergeUniqueById(previous, page.items)),
        )
        setHasMoreSessions(page.hasMore)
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
