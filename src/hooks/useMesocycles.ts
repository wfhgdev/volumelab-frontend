import { useCallback, useRef, useState } from 'react'
import { createMesocycle, deleteMesocycle, updateMesocycle } from '@/services/mesocycleService'
import { loadMesocycleDashboard } from '@/services/mesocycleDashboardService'
import type { MesocycleCreate, MesocycleUpdate } from '@/types/training'
import { sortMesocyclesForPicker } from '@/utils/sessionMetadata'
import { useAsyncResource } from './useAsyncResource'

export function useMesocycles() {
  const resource = useAsyncResource('mesocycles', loadMesocycleDashboard)
  const { data, updateData } = resource
  const [isSaving, setIsSaving] = useState(false)
  const mutationInFlight = useRef(false)

  const create = useCallback(async (payload: MesocycleCreate) => {
    if (!data || mutationInFlight.current) throw new Error('Espera a que termine la operación actual.')
    mutationInFlight.current = true
    setIsSaving(true)
    try {
      const created = await createMesocycle({ ...payload, user_id: data.userId })
      updateData((current) => ({
        ...current,
        mesocycles: sortMesocyclesForPicker([
          ...current.mesocycles.filter((mesocycle) => mesocycle.id !== created.id),
          created,
        ]),
      }))
      return created
    } finally {
      mutationInFlight.current = false
      setIsSaving(false)
    }
  }, [data, updateData])

  const update = useCallback(async (id: number, payload: MesocycleUpdate) => {
    if (!data?.mesocycles.some((mesocycle) => mesocycle.id === id)) {
      throw new Error('No puedes editar este mesociclo.')
    }
    if (mutationInFlight.current) throw new Error('Espera a que termine la operación actual.')
    mutationInFlight.current = true
    setIsSaving(true)
    try {
      const updated = await updateMesocycle(id, payload)
      updateData((current) => ({
        ...current,
        mesocycles: sortMesocyclesForPicker([
          ...current.mesocycles.filter((mesocycle) => mesocycle.id !== updated.id),
          updated,
        ]),
      }))
      return updated
    } finally {
      mutationInFlight.current = false
      setIsSaving(false)
    }
  }, [data, updateData])

  const remove = useCallback(async (id: number) => {
    if (!data?.mesocycles.some((mesocycle) => mesocycle.id === id)) throw new Error('No puedes eliminar este mesociclo.')
    if (mutationInFlight.current) throw new Error('Espera a que termine la operación actual.')
    mutationInFlight.current = true
    setIsSaving(true)
    try {
      await deleteMesocycle(id)
      updateData((current) => ({
        ...current,
        mesocycles: current.mesocycles.filter((mesocycle) => mesocycle.id !== id),
      }))
    } finally {
      mutationInFlight.current = false
      setIsSaving(false)
    }
  }, [data, updateData])

  return { ...resource, isSaving, create, update, remove }
}
