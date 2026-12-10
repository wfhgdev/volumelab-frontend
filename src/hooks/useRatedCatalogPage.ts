import { useEffect, useRef, useState } from 'react'
import { attachCatalogScores } from '@/services/catalogService'
import { isRequestCanceled, type RequestOptions } from '@/services/serviceHelper'

const VISIBLE_PAGE_SIZE = 20

type RatedPage<T, S> = {
  source: T[]
  items: (T & { score: S | null })[]
  count: number
  error: string | null
}

export function useRatedCatalogPage<T extends { id: number }, S extends { total_rates: number }>(
  source: T[] | null,
  getScore: (id: number, options: RequestOptions) => Promise<S>,
) {
  const scores = useRef(new Map<number, S | null>())
  const [requested, setRequested] = useState<{ source: T[]; count: number } | null>(null)
  const [resolved, setResolved] = useState<RatedPage<T, S> | null>(null)
  const count = requested?.source === source ? requested.count : VISIBLE_PAGE_SIZE
  const current = resolved?.source === source ? resolved : null

  useEffect(() => {
    if (!source) return
    const controller = new AbortController()
    async function load(items: T[]) {
      try {
        const rated = await attachCatalogScores(items.slice(0, count), scores.current, getScore, controller.signal)
        if (!controller.signal.aborted) setResolved({ source: items, items: rated, count, error: null })
      } catch (error) {
        if (controller.signal.aborted || isRequestCanceled(error)) return
        setResolved({ source: items, items: [], count, error: 'No se pudieron cargar las valoraciones.' })
      }
    }
    void load(source)
    return () => controller.abort()
  }, [source, count, getScore])

  const hasMore = !!source && !!current && current.items.length < source.length
  function loadMore() {
    if (source && hasMore && current?.count === count) setRequested({ source, count: count + VISIBLE_PAGE_SIZE })
  }

  return {
    items: current?.items ?? [],
    isLoading: !current,
    isLoadingMore: !!current && current.count < count,
    hasMore, loadMore, error: current?.error ?? null,
    clearScores: () => scores.current.clear(),
  }
}
