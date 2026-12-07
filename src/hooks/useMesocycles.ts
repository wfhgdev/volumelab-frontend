import { useCallback, useRef, useState } from 'react'
import { createMesocycle, deleteMesocycle } from '@/services/mesocycleService'
import { loadMesocycleDashboard } from '@/services/mesocycleDashboardService'
import type { MesocycleCreate } from '@/types/training'
import { useAsyncResource } from './useAsyncResource'

export function useMesocycles() {
  const resource = useAsyncResource('mesocycles', loadMesocycleDashboard)
  const { data, reload } = resource
  const [isSaving, setIsSaving] = useState(false)
  const mutationInFlight = useRef(false)

  const create = useCallback(async (payload: MesocycleCreate) => {
    if (!data || mutationInFlight.current) throw new Error('Espera a que termine la operación actual.')
    mutationInFlight.current = true
    setIsSaving(true)
    try {
      const created = await createMesocycle({ ...payload, user_id: data.userId })
      reload()
      return created
    } finally {
      mutationInFlight.current = false
      setIsSaving(false)
    }
  }, [data, reload])

  const remove = useCallback(async (id: number) => {
    if (!data?.mesocycles.some((mesocycle) => mesocycle.id === id)) throw new Error('No puedes eliminar este mesociclo.')
    if (mutationInFlight.current) throw new Error('Espera a que termine la operación actual.')
    mutationInFlight.current = true
    setIsSaving(true)
    try {
      await deleteMesocycle(id)
      reload()
    } finally {
      mutationInFlight.current = false
      setIsSaving(false)
    }
  }, [data, reload])

  return { ...resource, isSaving, create, remove }
}
