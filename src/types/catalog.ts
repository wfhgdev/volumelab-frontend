<<<<<<< HEAD
import type { PaginationParams } from '@/types/appUser'

export type ExerciseType = 'DINAMICO' | 'ISOMETRICO'
export type MuscleRole = 'PRIMARIO' | 'SECUNDARIO' | 'TERCIARIO'

=======
export type ExerciseType = 'DINAMICO' | 'ISOMETRICO'

export type MuscleRole = 'PRIMARIO' | 'SECUNDARIO' | 'TERCIARIO'

export type SessionStatus = 'ABIERTO' | 'CERRADO'

export type CatalogTab = 'exercises' | 'public-sessions'

export const PUBLIC_EXERCISES_LIMIT = 20

>>>>>>> origin/feature/exercise-catalog
export type MuscleGroup = {
  id: number
  name: string
  description: string | null
  created_by: number | null
}

<<<<<<< HEAD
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

=======
>>>>>>> origin/feature/exercise-catalog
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

<<<<<<< HEAD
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

=======
>>>>>>> origin/feature/exercise-catalog
export type MuscleWorkout = {
  workout_id: number
  muscle_group_id: number
  muscle_role: MuscleRole
  weighing: number
}

<<<<<<< HEAD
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
=======
export type WorkoutScore = {
  id_workout: number
  avg_rate: number
  total_rates: number
}

export type PublicSession = {
  id: number
  user_id: number
  week_id: number | null
  title: string | null
  session_date: string
  current_bodyweight_kg: number | string | null
  observation: string | null
  created_at: string
  closed_at: string | null
  public: boolean
  status: SessionStatus
}

export type SessionScore = {
  id_workout_session: number
  avg_rate: number
  total_rates: number
}

export type ExerciseCatalogItem = Workout & {
  score?: WorkoutScore | null
}

export type PublicSessionCatalogItem = PublicSession & {
  score?: SessionScore | null
>>>>>>> origin/feature/exercise-catalog
}
