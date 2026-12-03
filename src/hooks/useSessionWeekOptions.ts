import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMesocycle, listMesocycles } from '@/services/mesocycleService'
import { isRequestCanceled } from '@/services/serviceHelper'
import { getTrainingWeek, listTrainingWeeks } from '@/services/trainingWeekService'
import type { Mesocycle, TrainingWeek } from '@/types/training'
import {
  buildMesocycleWeekGroups,
  indexWeeksWithMesocycles,
  type MesocycleWeekGroup,
  type WeekWithMesocycle,
} from '@/utils/sessionMetadata'

const MESOCYCLE_LIMIT = 100
const TRAINING_WEEK_LIMIT = 100

type ResolvedWeekOptions = {
  key: string
  groups: MesocycleWeekGroup[]
  error: string | null
}

export function useSessionWeekOptions(
  enabled: boolean,
  userId: number | undefined,
  currentWeekId: number | null,
) {
  const [reloadToken, setReloadToken] = useState(0)
  const [resolved, setResolved] = useState<ResolvedWeekOptions | null>(null)

  const loadKey = enabled ? `${userId ?? 'current'}:${currentWeekId ?? 'none'}:${reloadToken}` : 'idle'

  const reload = useCallback(() => {
    setReloadToken((prev) => prev + 1)
  }, [])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    const currentKey = loadKey

    async function loadWeekOptions() {
      try {
        const mesocycles = await listMesocycles(
          userId !== undefined
            ? { user_id: userId, limit: MESOCYCLE_LIMIT }
            : { limit: MESOCYCLE_LIMIT },
          { signal },
        )

        const weekLists = await Promise.all(
          mesocycles.map((mesocycle) =>
            listTrainingWeeks(
              { mesocycle_id: mesocycle.id, limit: TRAINING_WEEK_LIMIT },
              { signal },
            ),
          ),
        )

        if (signal.aborted) {
          return
        }

        const mesocyclesById = new Map<number, Mesocycle>(
          mesocycles.map((mesocycle) => [mesocycle.id, mesocycle]),
        )
        const weeksByMesocycleId = new Map<number, TrainingWeek[]>()
        const seenWeekIds = new Set<number>()

        mesocycles.forEach((mesocycle, index) => {
          const weeks = weekLists[index] ?? []
          weeksByMesocycleId.set(mesocycle.id, weeks)
          for (const week of weeks) {
            seenWeekIds.add(week.id)
          }
        })

        if (currentWeekId !== null && !seenWeekIds.has(currentWeekId)) {
          try {
            const linkedWeek = await getTrainingWeek(currentWeekId, { signal })
            let linkedMesocycle = mesocyclesById.get(linkedWeek.mesocycle_id)
            if (!linkedMesocycle) {
              linkedMesocycle = await getMesocycle(linkedWeek.mesocycle_id, { signal })
              mesocyclesById.set(linkedMesocycle.id, linkedMesocycle)
            }
            const existingWeeks = weeksByMesocycleId.get(linkedMesocycle.id) ?? []
            weeksByMesocycleId.set(linkedMesocycle.id, [...existingWeeks, linkedWeek])
          } catch (fallbackError) {
            if (isRequestCanceled(fallbackError) || signal.aborted) {
              return
            }
          }
        }

        if (signal.aborted) {
          return
        }

        const groups = buildMesocycleWeekGroups(
          Array.from(mesocyclesById.values()),
          weeksByMesocycleId,
        )

        setResolved({
          key: currentKey,
          groups,
          error: null,
        })
      } catch (err) {
        if (isRequestCanceled(err) || signal.aborted) {
          return
        }
        setResolved({
          key: currentKey,
          groups: [],
          error:
            err instanceof Error
              ? err.message
              : 'No se pudieron cargar las semanas de entrenamiento.',
        })
      }
    }

    void loadWeekOptions()

    return () => {
      controller.abort()
    }
  }, [currentWeekId, enabled, loadKey, userId])

  const activeResolved = enabled && resolved?.key === loadKey ? resolved : null
  const isLoading = enabled && activeResolved === null
  const groups = useMemo(() => activeResolved?.groups ?? [], [activeResolved])
  const weeksById = useMemo<Map<number, WeekWithMesocycle>>(
    () => indexWeeksWithMesocycles(groups),
    [groups],
  )

  return {
    groups,
    weeksById,
    isLoading,
    error: activeResolved?.error ?? null,
    reload,
  }
}
