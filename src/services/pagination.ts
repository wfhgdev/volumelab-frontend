import type { PaginationParams } from '@/types/appUser'
import type { RequestOptions } from './serviceHelper'

const PAGE_SIZE = 500

type LoadPage<T> = (page: Required<PaginationParams>, options: RequestOptions) => Promise<T[]>

export async function* iteratePages<T>(loadPage: LoadPage<T>, signal?: AbortSignal) {
  let skip = 0
  while (true) {
    signal?.throwIfAborted()
    const page = await loadPage({ skip, limit: PAGE_SIZE }, { signal })
    signal?.throwIfAborted()
    yield page
    if (page.length < PAGE_SIZE) return
    skip += page.length
  }
}

export async function collectPages<T>(loadPage: LoadPage<T>, signal?: AbortSignal): Promise<T[]> {
  const items: T[] = []
  for await (const page of iteratePages(loadPage, signal)) items.push(...page)
  return items
}
