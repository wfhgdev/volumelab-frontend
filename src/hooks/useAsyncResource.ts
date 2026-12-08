import { useCallback, useEffect, useState } from 'react'
import { isRequestCanceled } from '@/services/serviceHelper'

export function useAsyncResource<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>) {
  const [revision, setRevision] = useState(0)
  const [resolved, setResolved] = useState<{ key: string; data: T | null; error: string | null } | null>(null)
  const requestKey = key === null ? null : `${key}:${revision}`
  const reload = useCallback(() => setRevision((value) => value + 1), [])
  const updateData = useCallback((updater: (data: T) => T) => {
    setResolved((current) => {
      if (!current || current.key !== requestKey || current.data === null) return current
      return { ...current, data: updater(current.data) }
    })
  }, [requestKey])

  useEffect(() => {
    if (requestKey === null) return
    const currentKey = requestKey
    const controller = new AbortController()
    async function resolve() {
      try {
        const data = await load(controller.signal)
        if (!controller.signal.aborted) setResolved({ key: currentKey, data, error: null })
      } catch (error) {
        if (controller.signal.aborted || isRequestCanceled(error)) return
        setResolved({ key: currentKey, data: null, error: error instanceof Error ? error.message : 'No se pudieron cargar los datos.' })
      }
    }
    void resolve()
    return () => controller.abort()
  }, [load, requestKey])

  const active = requestKey !== null && resolved?.key === requestKey ? resolved : null
  return { data: active?.data ?? null, error: active?.error ?? null, isLoading: requestKey !== null && active === null, reload, updateData }
}
