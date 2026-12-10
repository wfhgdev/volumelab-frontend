import { useCallback, useMemo, useRef, useState } from 'react'
import {
  loadCatalogExercises, loadCatalogMuscleGroups, loadCatalogSessions, loadGroupWorkoutIds, loadPublicQuota,
} from '@/services/catalogService'
import { getSessionScore } from '@/services/sessionRateService'
import { getWorkoutScore } from '@/services/workoutRateService'
import { PUBLIC_EXERCISES_LIMIT, type CatalogTab } from '@/types/catalog'
import { filterPublicSessionsByQuery, filterWorkoutsByQuery } from '@/utils/catalogSearch'
import { useAsyncResource } from './useAsyncResource'
import { useRatedCatalogPage } from './useRatedCatalogPage'

function useCatalogExercises(query: string, groupId: number | null) {
  const groups = useRef(new Map<number, Set<number>>())
  const loadGroup = useCallback(async (signal: AbortSignal) => {
    if (groupId === null) return null
    const cached = groups.current.get(groupId)
    if (cached) return cached
    const ids = await loadGroupWorkoutIds(groupId, signal)
    signal.throwIfAborted()
    groups.current.set(groupId, ids)
    return ids
  }, [groupId])
  const group = useAsyncResource(groupId === null ? null : String(groupId), loadGroup)
  const catalog = useAsyncResource('exercises', loadCatalogExercises)
  const matches = useMemo(() => {
    if (!catalog.data || (groupId !== null && !group.data)) return null
    const items = group.data ? catalog.data.filter((item) => group.data?.has(item.id)) : catalog.data
    return filterWorkoutsByQuery(items, query)
  }, [catalog.data, group.data, groupId, query])
  const page = useRatedCatalogPage(matches, getWorkoutScore)
  const error = catalog.error ?? group.error ?? page.error

  function retryExercises() {
    groups.current.clear()
    page.clearScores()
    group.reload()
    catalog.reload()
  }

  return {
    exercises: page.items, exercisesError: error,
    isLoadingExercises: !error && page.isLoading, isLoadingMoreExercises: page.isLoadingMore,
    hasMoreExercises: page.hasMore, loadMoreExercises: page.loadMore, retryExercises,
  }
}

function useCatalogSessions(query: string, enabled: boolean) {
  const catalog = useAsyncResource(enabled ? 'public-sessions' : null, loadCatalogSessions)
  const matches = useMemo(() => catalog.data ? filterPublicSessionsByQuery(catalog.data, query) : null, [catalog.data, query])
  const page = useRatedCatalogPage(matches, getSessionScore)
  const error = catalog.error ?? page.error

  function retrySessions() {
    page.clearScores()
    catalog.reload()
  }

  return {
    publicSessions: page.items, sessionsError: error,
    isLoadingSessions: enabled && !error && page.isLoading, isLoadingMoreSessions: page.isLoadingMore,
    hasMoreSessions: page.hasMore, loadMoreSessions: page.loadMore, retrySessions,
  }
}

export function useCatalog() {
  const [activeTab, setTab] = useState<CatalogTab>('exercises')
  const [sessionsEnabled, setSessionsEnabled] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMuscleGroupId, setSelectedMuscleGroupId] = useState<number | null>(null)
  const groups = useAsyncResource('muscle-groups', loadCatalogMuscleGroups)
  const quota = useAsyncResource('quota', loadPublicQuota)
  const exercises = useCatalogExercises(searchQuery, selectedMuscleGroupId)
  const sessions = useCatalogSessions(searchQuery, sessionsEnabled)

  function setActiveTab(tab: CatalogTab) {
    setTab(tab)
    if (tab === 'public-sessions') setSessionsEnabled(true)
  }

  return {
    activeTab, setActiveTab, searchQuery, setSearchQuery, selectedMuscleGroupId, setSelectedMuscleGroupId,
    muscleGroups: groups.data ?? [],
    publicExercisesCount: quota.data?.exercises ?? 0, publicSessionsCount: quota.data?.sessions ?? 0,
    publicExercisesLimit: PUBLIC_EXERCISES_LIMIT, publicSessionsLimit: PUBLIC_EXERCISES_LIMIT,
    ...exercises, ...sessions,
  }
}
