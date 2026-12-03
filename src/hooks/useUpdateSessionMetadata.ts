import { useCallback, useState } from 'react'
import { updateWorkoutSession } from '@/services/workoutSessionService'
import type { WorkoutSession, WorkoutSessionUpdate } from '@/types/training'

export function useUpdateSessionMetadata() {
  const [isSaving, setIsSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setSubmitError(null)
  }, [])

  const saveMetadata = useCallback(
    async (sessionId: number, payload: WorkoutSessionUpdate): Promise<WorkoutSession | null> => {
      if (isSaving) {
        return null
      }
      setSubmitError(null)
      setIsSaving(true)

      try {
        return await updateWorkoutSession(sessionId, payload)
      } catch (err) {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'No se pudieron guardar los datos de la sesión.',
        )
        return null
      } finally {
        setIsSaving(false)
      }
    },
    [isSaving],
  )

  return {
    isSaving,
    submitError,
    clearError,
    saveMetadata,
  }
}
