import type { WeightHistory, WorkoutSession, WorkoutSet } from '@/types/progress'
import type { WeightHistory as WeightRecord } from '@/types/tracking'
import type { WorkoutSession as SessionRecord, WorkoutSet as SetRecord } from '@/types/training'
import { getCurrentUser } from './authService'
import { listMuscleGroups } from './muscleGroupService'
import { listMuscleWorkouts } from './muscleWorkoutService'
import { collectPages } from './pagination'
import { createWeightHistory, listWeightHistory } from './weightHistoryService'
import { listWorkouts } from './workoutService'
import { listOwnWorkoutSessions } from './workoutSessionService'
import { listSessionSets } from './workoutSetService'

const SESSION_BATCH_SIZE = 4

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeWeightHistory(raw: WeightRecord): WeightHistory | null {
  const weightKg = toNumber(raw.weight_kg)
  if (weightKg === null || weightKg <= 0) return null
  return { ...raw, weight_kg: weightKg }
}

function normalizeSession(raw: SessionRecord): WorkoutSession {
  return { ...raw, current_bodyweight_kg: toNumber(raw.current_bodyweight_kg) }
}

function normalizeSet(raw: SetRecord): WorkoutSet {
  return {
    ...raw,
    added_weight_kg: toNumber(raw.added_weight_kg),
    effective_weight_kg: toNumber(raw.effective_weight_kg),
    one_rm_kg: toNumber(raw.one_rm_kg),
    one_rm_percentage: toNumber(raw.one_rm_percentage),
    volume_load: toNumber(raw.volume_load),
  }
}

export function sortWeightHistory(records: WeightHistory[]): WeightHistory[] {
  return [...records].sort((first, second) => Date.parse(first.created_at) - Date.parse(second.created_at))
}

async function loadProgressSets(sessions: SessionRecord[], signal: AbortSignal): Promise<WorkoutSet[]> {
  const sets: WorkoutSet[] = []
  for (let start = 0; start < sessions.length; start += SESSION_BATCH_SIZE) {
    signal.throwIfAborted()
    const batch = sessions.slice(start, start + SESSION_BATCH_SIZE)
    const groups = await Promise.all(batch.map((session) => listSessionSets(session.id, signal)))
    for (const group of groups) {
      for (const record of group) sets.push(normalizeSet(record))
    }
  }
  return sets
}

export async function loadProgress(signal: AbortSignal) {
  const { id: userId } = await getCurrentUser({ signal })
  const [history, sessions, workouts, muscleGroups, muscleWorkouts] = await Promise.all([
    collectPages((page, options) => listWeightHistory({ ...page, user_id: userId }, options), signal),
    listOwnWorkoutSessions(userId, { signal }),
    collectPages((page, options) => listWorkouts({ ...page, state: true }, options), signal),
    collectPages(listMuscleGroups, signal),
    collectPages(listMuscleWorkouts, signal),
  ])
  const weights = history.filter((record) => record.user_id === userId).map(normalizeWeightHistory)
  return {
    userId, workouts, muscleGroups, muscleWorkouts,
    sessions: sessions.map(normalizeSession),
    workoutSets: await loadProgressSets(sessions, signal),
    weightHistory: sortWeightHistory(weights.filter((weight) => weight !== null)),
  }
}

export async function createWeightEntry(weightKg: number): Promise<WeightHistory> {
  const record = await createWeightHistory({ weight_kg: weightKg })
  const created = normalizeWeightHistory(record)
  if (!created) throw new Error('El servidor devolvió un peso no válido.')
  return created
}
