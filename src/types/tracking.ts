import type { PaginationParams } from '@/types/appUser'

export type WeightHistory = {
  id: number
  user_id: number
  weight_kg: string
  created_at: string
}

export type WeightHistoryCreate = {
  user_id?: number | null
  weight_kg: number | string
}

export type WeightHistoryUpdate = {
  user_id?: number | null
  weight_kg?: number | string | null
}

export type WeightHistoryListParams = PaginationParams & {
  user_id?: number
}

export type WorkoutRate = {
  id: number
  id_workout: number
  user_id: number
  rate: number
  created_at: string
}

export type WorkoutRateCreate = {
  id_workout: number
  rate: number
  user_id?: number | null
}

export type WorkoutScore = {
  id_workout: number
  avg_rate: number
  total_rates: number
}

export type SessionScore = {
  id_workout_session: number
  avg_rate: number
  total_rates: number
}
