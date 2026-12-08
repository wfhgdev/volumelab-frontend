import type { PaginationParams } from '@/types/appUser'
import type { RequestOptions } from './serviceHelper'

const PAGE_SIZE = 500

export async function collectPages<T>(loadPage: (params: Required<PaginationParams>, options: RequestOptions) => Promise<T[]>, signal: AbortSignal): Promise<T[]> {
  const items: T[] = []
  for (let skip = 0; ; skip += PAGE_SIZE) {
    signal.throwIfAborted()
    const page = await loadPage({ skip, limit: PAGE_SIZE }, { signal })
    signal.throwIfAborted()
    items.push(...page)
    if (page.length < PAGE_SIZE) return items
  }
}
