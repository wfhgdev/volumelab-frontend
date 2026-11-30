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

export type AppUser = {
  id: number
  email: string
  name: string | null
  lastname: string | null
}

export async function getWeightHistory(): Promise<WeightHistory[]> {
  const response = await api.get<WeightHistory[]>('/weight-history/')
  return response.data
}

export async function createWeightEntry(weightKg: number): Promise<WeightHistory> {
  try {
    const response = await api.post<WeightHistory>('/weight-history/', { weight_kg: weightKg })
    return response.data
  } catch {
    throw new Error('No se pudo guardar el peso. Inténtalo de nuevo.')
  }
}

export async function getWorkoutSessions(): Promise<WorkoutSession[]> {
  const response = await api.get<WorkoutSession[]>('/workout-sessions/')
  return response.data
}

export async function getCurrentUser(): Promise<AppUser> {
  const response = await api.get<AppUser>('/auth/me')
  return response.data
}

export async function deleteUser(userId: number): Promise<void> {
  await api.delete(`/app-users/${userId}`)
}
