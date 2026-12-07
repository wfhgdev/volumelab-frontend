import api from './api'

export type WeightHistory = {
  id: number
  user_id: number
  weight_kg: number
  created_at: string
}

export type WorkoutSession = {
  id: number
  user_id: number
  week_id: number | null
  title: string | null
  session_date: string
  current_bodyweight_kg: number | null
  observation: string | null
  created_at: string
  closed_at: string | null
  public: boolean
  status: string
}

export type WorkoutSet = {
  id: number
  session_id: number
  exercise_id: number
  exercise_order: number
  set_number: number
  added_weight_kg: number | null
  reps: number | null
  duration_second: number | null
  rir: number | null
  note: string | null
  effective_weight_kg: number | null
  one_rm_kg: number | null
  one_rm_percentage: number | null
  volume_load: number | null
  completed: boolean
}

export type AppUser = {
  id: number
  email: string
  name: string | null
  lastname: string | null
}

const PAGE_SIZE = 500

// El backend serializa los campos Decimal como texto ("75.50").
type RawWeightHistory = Omit<WeightHistory, 'weight_kg'> & { weight_kg: unknown }
type RawWorkoutSession = Omit<WorkoutSession, 'current_bodyweight_kg'> & {
  current_bodyweight_kg: unknown
}
type RawWorkoutSet = Omit<
  WorkoutSet,
  'added_weight_kg' | 'effective_weight_kg' | 'one_rm_kg' | 'one_rm_percentage' | 'volume_load'
> & {
  added_weight_kg: unknown
  effective_weight_kg: unknown
  one_rm_kg: unknown
  one_rm_percentage: unknown
  volume_load: unknown
}

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

async function fetchAllPages<T>(
  path: string,
  params: Record<string, string | number> = {},
): Promise<T[]> {
  const rows: T[] = []
  let skip = 0
  let hasMore = true

  while (hasMore) {
    const response = await api.get<T[]>(path, {
      params: { ...params, skip, limit: PAGE_SIZE },
    })
    const page = response.data
    rows.push(...page)
    hasMore = page.length === PAGE_SIZE
    skip += PAGE_SIZE
  }

  return rows
}

function normalizeWeightHistory(raw: RawWeightHistory): WeightHistory | null {
  const weightKg = toNumber(raw.weight_kg)
  if (weightKg === null || weightKg <= 0) return null
  return { ...raw, weight_kg: weightKg }
}

function normalizeSession(raw: RawWorkoutSession): WorkoutSession {
  return { ...raw, current_bodyweight_kg: toNumber(raw.current_bodyweight_kg) }
}

function normalizeSet(raw: RawWorkoutSet): WorkoutSet {
  return {
    ...raw,
    added_weight_kg: toNumber(raw.added_weight_kg),
    effective_weight_kg: toNumber(raw.effective_weight_kg),
    one_rm_kg: toNumber(raw.one_rm_kg),
    one_rm_percentage: toNumber(raw.one_rm_percentage),
    volume_load: toNumber(raw.volume_load),
  }
}

export async function getWeightHistory(userId: number): Promise<WeightHistory[]> {
  const rows = await fetchAllPages<RawWeightHistory>('/weight-history/', { user_id: userId })
  return rows
    .map(normalizeWeightHistory)
    .filter((row): row is WeightHistory => row !== null)
}

export async function createWeightEntry(weightKg: number): Promise<WeightHistory> {
  try {
    const response = await api.post<RawWeightHistory>('/weight-history/', {
      weight_kg: weightKg,
    })
    const created = normalizeWeightHistory(response.data)
    if (!created) throw new Error('Respuesta de peso no válida')
    return created
  } catch {
    throw new Error('No se pudo guardar el peso. Inténtalo de nuevo.')
  }
}

export async function getWorkoutSessions(userId: number): Promise<WorkoutSession[]> {
  const rows = await fetchAllPages<RawWorkoutSession>('/workout-sessions/', { user_id: userId })
  return rows.map(normalizeSession)
}

export async function getWorkoutSets(): Promise<WorkoutSet[]> {
  const rows = await fetchAllPages<RawWorkoutSet>('/workout-sets/')
  return rows.map(normalizeSet)
}

export async function getWorkoutSetsBySession(sessionId: number): Promise<WorkoutSet[]> {
  const rows = await fetchAllPages<RawWorkoutSet>('/workout-sets/', { session_id: sessionId })
  return rows.map(normalizeSet)
}

export async function getCurrentUser(): Promise<AppUser> {
  const response = await api.get<AppUser>('/auth/me')
  return response.data
}

export async function getAllMuscleGroups(): Promise<import('@/types/catalog').MuscleGroup[]> {
  return fetchAllPages<import('@/types/catalog').MuscleGroup>('/muscle-groups/')
}

export async function getAllMuscleWorkouts(): Promise<import('@/types/catalog').MuscleWorkout[]> {
  return fetchAllPages<import('@/types/catalog').MuscleWorkout>('/muscle-workouts/')
}

export async function deleteUser(userId: number): Promise<void> {
  await api.delete(`/app-users/${userId}`)
}
