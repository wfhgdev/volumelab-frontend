import { listWeightHistory } from '@/services/weightHistoryService'
import { updateWorkoutSession } from '@/services/workoutSessionService'
import { createWorkoutSet, updateWorkoutSet } from '@/services/workoutSetService'
import type { EditableSetRow } from '@/types/activeSession'
import type { Workout } from '@/types/catalog'
import type { WorkoutSession, WorkoutSet } from '@/types/training'
import { getLatestBodyweightKg, type ValidatedSetPayload } from '@/utils/activeSession'
import { removePendingExerciseId } from '@/utils/activeSessionStorage'

const WEIGHT_HISTORY_LIMIT = 100

export const BODYWEIGHT_REQUIRED_ERROR =
  'Registra tu peso corporal antes de guardar series de ejercicios con peso corporal.'

export class MissingBodyweightError extends Error {
  constructor() {
    super(BODYWEIGHT_REQUIRED_ERROR)
    this.name = 'MissingBodyweightError'
  }
}

type ResolveBodyweightParams = {
  session: WorkoutSession
  userId: number
  signal?: AbortSignal
}

export async function resolveSessionBodyweight({
  session,
  userId,
  signal,
}: ResolveBodyweightParams): Promise<WorkoutSession> {
  if (session.current_bodyweight_kg !== null) {
    return session
  }

  const weights = await listWeightHistory(
    { user_id: userId, limit: WEIGHT_HISTORY_LIMIT },
    { signal },
  )
  const latestWeight = getLatestBodyweightKg(weights)
  if (latestWeight === null) {
    throw new MissingBodyweightError()
  }

  return updateWorkoutSession(
    session.id,
    { current_bodyweight_kg: latestWeight },
    { signal },
  )
}

type PersistWorkoutSetParams = {
  session: WorkoutSession
  workout: Workout
  row: EditableSetRow
  payload: ValidatedSetPayload
  completed: boolean
  userId: number
  resolveBodyweight?: boolean
  signal?: AbortSignal
}

export type PersistWorkoutSetResult = {
  session: WorkoutSession
  savedSet: WorkoutSet
}

export async function persistWorkoutSet({
  session,
  workout,
  row,
  payload,
  completed,
  userId,
  resolveBodyweight = true,
  signal,
}: PersistWorkoutSetParams): Promise<PersistWorkoutSetResult> {
  let currentSession = session

  if (resolveBodyweight && workout.is_bodyweight && currentSession.current_bodyweight_kg === null) {
    currentSession = await resolveSessionBodyweight({
      session: currentSession,
      userId,
      signal,
    })
  }

  const savedSet =
    row.id === null
      ? await createWorkoutSet(
          {
            session_id: currentSession.id,
            exercise_id: workout.id,
            exercise_order: row.exerciseOrder,
            set_number: row.setNumber,
            added_weight_kg: payload.added_weight_kg,
            reps: payload.reps,
            duration_second: payload.duration_second,
            rir: payload.rir,
            completed,
          },
          { signal },
        )
      : await updateWorkoutSet(
          row.id,
          {
            added_weight_kg: payload.added_weight_kg,
            reps: payload.reps,
            duration_second: payload.duration_second,
            rir: payload.rir,
            completed,
          },
          { signal },
        )

  if (row.id === null) {
    removePendingExerciseId(currentSession.id, workout.id)
  }

  return {
    session: currentSession,
    savedSet,
  }
}
