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

export type WorkoutRateUpdate = {
  rate: number
}

export type WorkoutRateListParams = PaginationParams & {
  id_workout?: number
  user_id?: number
}

export type WorkoutScore = {
  id_workout: number
  avg_rate: number
  total_rates: number
}

export type SessionRate = {
  id: number
  id_workout_session: number
  user_id: number
  rate: number
  created_at: string
}

export type SessionRateCreate = {
  id_workout_session: number
  rate: number
  user_id?: number | null
}

export type SessionRateUpdate = {
  rate: number
}

export type SessionRateListParams = PaginationParams & {
  id_workout_session?: number
  user_id?: number
}

export type SessionScore = {
  id_workout_session: number
  avg_rate: number
  total_rates: number
}

export type AuditAction = 'INSERT' | 'UPDATE' | 'DELETE' | 'EXPORT'

export type AuditRecord = {
  id: number
  user_id: number | null
  entity: string
  record_id: string
  action: AuditAction
  endpoint: string | null
  created_at: string
}

export type AuditListParams = PaginationParams & {
  user_id?: number
  entity?: string
  record_id?: string
  action?: AuditAction
  date_from?: string
  date_to?: string
}
