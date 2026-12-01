import type { PaginationParams } from '@/types/appUser'

export type ExerciseType = 'DINAMICO' | 'ISOMETRICO'
export type MuscleRole = 'PRIMARIO' | 'SECUNDARIO' | 'TERCIARIO'

export type MuscleGroup = {
  id: number
  name: string
  description: string | null
  created_by: number | null
}

export type MuscleGroupCreate = {
  name: string
  description?: string | null
  created_by?: number | null
}

export type MuscleGroupUpdate = {
  name?: string | null
  description?: string | null
  created_by?: number | null
}

export type MuscleGroupListParams = PaginationParams & {
  created_by?: number
}

export type Workout = {
  id: number
  name: string
  description: string | null
  type: ExerciseType
  is_bodyweight: boolean
  allow_positive_ballast: boolean
  allow_negative_ballast: boolean
  public: boolean
  state: boolean
  created_by: number | null
}

export type WorkoutCreate = {
  name: string
  description?: string | null
  type: ExerciseType
  is_bodyweight?: boolean
  allow_positive_ballast?: boolean
  allow_negative_ballast?: boolean
  public?: boolean
  state?: boolean
  created_by?: number | null
}

export type WorkoutUpdate = {
  name?: string | null
  description?: string | null
  type?: ExerciseType | null
  is_bodyweight?: boolean | null
  allow_positive_ballast?: boolean | null
  allow_negative_ballast?: boolean | null
  public?: boolean | null
  state?: boolean | null
  created_by?: number | null
}

export type WorkoutListParams = PaginationParams & {
  created_by?: number
  type?: ExerciseType
  public?: boolean
  state?: boolean
}

export type MuscleWorkout = {
  workout_id: number
  muscle_group_id: number
  muscle_role: MuscleRole
  weighing: number
}

export type MuscleWorkoutCreate = {
  workout_id: number
  muscle_group_id: number
  muscle_role: MuscleRole
  weighing?: number | null
}

export type MuscleWorkoutUpdate = {
  muscle_role?: MuscleRole | null
  weighing?: number | null
}

export type MuscleWorkoutListParams = PaginationParams & {
  workout_id?: number
  muscle_group_id?: number
  muscle_role?: MuscleRole
}
