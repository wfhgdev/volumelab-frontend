import { useCallback } from 'react'
import { loadMesocycleWeeks, loadMesocycleWeekSessions } from '@/services/mesocycleDashboardService'
import { useAsyncResource } from './useAsyncResource'

export function useMesocycleWeeks(mesocycleId: number) {
  const load = useCallback((signal: AbortSignal) => loadMesocycleWeeks(mesocycleId, signal), [mesocycleId])
  return useAsyncResource(`mesocycle:${mesocycleId}`, load)
}

export function useMesocycleWeekSessions(userId: number, weekId: number) {
  const load = useCallback((signal: AbortSignal) => loadMesocycleWeekSessions(userId, weekId, signal), [userId, weekId])
  return useAsyncResource(`week:${userId}:${weekId}`, load)
}
