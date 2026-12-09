import { useRef, useState } from 'react'
import { deleteAppUser, updateAppUser } from '@/services/appUserService'
import { getCurrentUser } from '@/services/authService'
import type { AccountProfileUpdate } from '@/utils/accountProfile'
import { useAsyncResource } from './useAsyncResource'

export function useAccount() {
  const resource = useAsyncResource('account', getCurrentUser)
  const { data: user, updateData } = resource
  const busy = useRef(false)
  const [operation, setOperation] = useState<'save' | 'delete' | null>(null)

  async function save(changes: AccountProfileUpdate) {
    if (!user || busy.current) return null
    busy.current = true
    setOperation('save')
    try {
      const updated = await updateAppUser(user.id, changes)
      updateData(() => updated)
      return updated
    } finally {
      busy.current = false
      setOperation(null)
    }
  }

  async function remove() {
    if (!user || busy.current) return false
    busy.current = true
    setOperation('delete')
    try {
      await deleteAppUser(user.id)
      return true
    } finally {
      busy.current = false
      setOperation(null)
    }
  }

  return { user, error: resource.error, isLoading: resource.isLoading, reload: resource.reload, operation, save, remove }
}
