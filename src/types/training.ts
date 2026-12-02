import type { PaginationParams } from '@/types/appUser'

export type MesocycleStatus = 'PLANIFICADO' | 'ACTIVO' | 'FINALIZADO'
export type SessionStatus = 'ABIERTO' | 'CERRADO'
export type ExportFormat = 'csv' | 'xlsx'

export type Mesocycle = {
  id: number
  user_id: number
  name: string
  start_date: string
  end_date: string
  status: MesocycleStatus
}

export type MesocycleCreate = {
  name: string
  start_date: string
  end_date: string
  status?: MesocycleStatus
  user_id?: number | null
}

export type MesocycleUpdate = {
  name?: string | null
  start_date?: string | null
  end_date?: string | null
  status?: MesocycleStatus | null
}

export type MesocycleListParams = PaginationParams & {
  user_id?: number
  status?: MesocycleStatus
}

export type TrainingWeek = {
  id: number
  mesocycle_id: number
  week_order: number
  start_date: string
  end_date: string
}

export type TrainingWeekCreate = {
  mesocycle_id: number
  week_order: number
  start_date: string
  end_date: string
}

export type TrainingWeekUpdate = {
  mesocycle_id?: number | null
  week_order?: number | null
  start_date?: string | null
  end_date?: string | null
}

export type TrainingWeekListParams = PaginationParams & {
  mesocycle_id?: number
}

export type WorkoutSession = {
  id: number
  user_id: number
  week_id: number | null
  title: string | null
  session_date: string
  current_bodyweight_kg: string | null
  observation: string | null
  created_at: string
  closed_at: string | null
  public: boolean
  status: SessionStatus
}

export type WorkoutSessionCreate = {
  user_id?: number | null
  week_id?: number | null
  title?: string | null
  session_date: string
  current_bodyweight_kg?: number | string | null
  observation?: string | null
  closed_at?: string | null
  public?: boolean
  status?: SessionStatus
}

export type WorkoutSessionUpdate = {
  user_id?: number | null
  week_id?: number | null
  title?: string | null
  session_date?: string | null
  current_bodyweight_kg?: number | string | null
  observation?: string | null
  closed_at?: string | null
  public?: boolean | null
  status?: SessionStatus | null
}

export type WorkoutSessionListParams = PaginationParams & {
  user_id?: number
  week_id?: number
  status?: SessionStatus
  public?: boolean
}

export type WorkoutSet = {
  id: number
  session_id: number
  exercise_id: number
  exercise_order: number
  set_number: number
  added_weight_kg: string | null
  reps: number | null
  duration_second: number | null
  rir: number | null
  note: string | null
  effective_weight_kg: string | null
  one_rm_kg: string | null
  one_rm_percentage: string | null
  volume_load: string | null
  completed: boolean
}

export type WorkoutSetCreate = {
  session_id: number
  exercise_id: number
  exercise_order: number
  set_number: number
  added_weight_kg?: number | string | null
  reps?: number | null
  duration_second?: number | null
  rir?: number | null
  note?: string | null
  completed?: boolean
}

export type WorkoutSetUpdate = {
  session_id?: number | null
  exercise_id?: number | null
  exercise_order?: number | null
  set_number?: number | null
  added_weight_kg?: number | string | null
  reps?: number | null
  duration_second?: number | null
  rir?: number | null
  note?: string | null
  completed?: boolean | null
}

export type WorkoutSetListParams = PaginationParams & {
  session_id?: number
  exercise_id?: number
}
