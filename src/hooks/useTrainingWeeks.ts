import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCurrentUser } from '@/services/authService'
import { listMesocycles } from '@/services/mesocycleService'
import { isRequestCanceled } from '@/services/serviceHelper'
import {
  createTrainingWeek,
  deleteTrainingWeek,
  listTrainingWeeks,
  updateTrainingWeek,
} from '@/services/trainingWeekService'
import type {
  Mesocycle,
  TrainingWeek,
  TrainingWeekCreate,
  TrainingWeekUpdate,
} from '@/types/training'
import { sortMesocyclesForPicker } from '@/utils/sessionMetadata'
import { sortTrainingWeeks } from '@/utils/trainingWeeks'

const MESOCYCLES_LIMIT = 100
const TRAINING_WEEKS_LIMIT = 500
const FALLBACK_LOAD_ERROR = 'No se pudieron cargar las semanas de entrenamiento.'

type ResolvedWeeksState = {
  weeks: TrainingWeek[]
  mesocycles: Mesocycle[]
  error: string | null
}

export function useTrainingWeeks() {
  const [reloadToken, setReloadToken] = useState(0)
  const [resolved, setResolved] = useState<ResolvedWeeksState | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const reload = useCallback(() => {
    setResolved(null)
    setReloadToken((previous) => previous + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      try {
        const user = await getCurrentUser({ signal })
        const [mesocycles, allWeeks] = await Promise.all([
          listMesocycles({ user_id: user.id, limit: MESOCYCLES_LIMIT }, { signal }),
          listTrainingWeeks({ limit: TRAINING_WEEKS_LIMIT }, { signal }),
        ])

        if (signal.aborted) {
          return
        }

        const ownedMesocycleIds = new Set(mesocycles.map((item) => item.id))
        const ownedWeeks = allWeeks.filter((week) => ownedMesocycleIds.has(week.mesocycle_id))

        setResolved({
          mesocycles: sortMesocyclesForPicker(mesocycles),
          weeks: sortTrainingWeeks(ownedWeeks, mesocycles),
          error: null,
        })
      } catch (err) {
        if (isRequestCanceled(err) || signal.aborted) {
          return
        }
        setResolved({
          mesocycles: [],
          weeks: [],
          error: err instanceof Error ? err.message : FALLBACK_LOAD_ERROR,
        })
      }
    }

    void load()

    return () => {
      controller.abort()
    }
  }, [reloadToken])

  const mesocycles = useMemo(() => resolved?.mesocycles ?? [], [resolved])
  const weeks = useMemo(() => resolved?.weeks ?? [], [resolved])

  const mesocyclesById = useMemo(() => {
    const map = new Map<number, Mesocycle>()
    for (const mesocycle of mesocycles) {
      map.set(mesocycle.id, mesocycle)
    }
    return map
  }, [mesocycles])

  const createWeek = useCallback(
    async (payload: TrainingWeekCreate): Promise<TrainingWeek> => {
      setIsSaving(true)
      try {
        const created = await createTrainingWeek(payload)
        setResolved((current) => {
          if (!current) {
            return current
          }
          return {
            ...current,
            weeks: sortTrainingWeeks([...current.weeks, created], current.mesocycles),
          }
        })
        return created
      } finally {
        setIsSaving(false)
      }
    },
    [],
  )

  const updateWeek = useCallback(
    async (weekId: number, payload: TrainingWeekUpdate): Promise<TrainingWeek> => {
      setIsSaving(true)
      try {
        const updated = await updateTrainingWeek(weekId, payload)
        setResolved((current) => {
          if (!current) {
            return current
          }
          const nextWeeks = current.weeks.map((week) => (week.id === weekId ? updated : week))
          return {
            ...current,
            weeks: sortTrainingWeeks(nextWeeks, current.mesocycles),
          }
        })
        return updated
      } finally {
        setIsSaving(false)
      }
    },
    [],
  )

  const deleteWeek = useCallback(async (weekId: number): Promise<void> => {
    setDeletingId(weekId)
    try {
      await deleteTrainingWeek(weekId)
      setResolved((current) => {
        if (!current) {
          return current
        }
        return {
          ...current,
          weeks: current.weeks.filter((week) => week.id !== weekId),
        }
      })
    } finally {
      setDeletingId(null)
    }
  }, [])

  return {
    weeks,
    mesocycles,
    mesocyclesById,
    isLoading: resolved === null,
    error: resolved?.error ?? null,
    isSaving,
    deletingId,
    reload,
    createWeek,
    updateWeek,
    deleteWeek,
  }
}
