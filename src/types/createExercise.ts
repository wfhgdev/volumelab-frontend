import type { ExerciseType, MuscleRole, Workout, WorkoutCreate } from '@/types/catalog'

export type MuscleAssignmentInput = {
  muscle_group_id: number
  muscle_role: MuscleRole
}

export type WorkoutImageSelection = {
  imageStart: File | null
  imageEnd: File | null
}

export type CreateExerciseFormValues = {
  name: string
  description: string
  type: ExerciseType
  is_bodyweight: boolean
  allow_positive_ballast: boolean
  allow_negative_ballast: boolean
  public: boolean
  muscles: MuscleAssignmentInput[]
}

export type CreateExerciseFieldName = 'name' | 'description' | 'muscles'

export type CreateExerciseFieldErrors = Partial<Record<CreateExerciseFieldName, string>>

export type CreateExerciseSubmission = {
  workout: WorkoutCreate
  muscles: MuscleAssignmentInput[]
  images?: WorkoutImageSelection
}

export type CreateExerciseResult = {
  workout: Workout
  imageUploadWarning: string | null
  failedImages: WorkoutImageSelection | null
}
